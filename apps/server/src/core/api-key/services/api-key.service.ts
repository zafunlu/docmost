import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiKeyRepo } from '@docmost/db/repos/api-key/api-key.repo';
import { UserRepo } from '@docmost/db/repos/user/user.repo';
import { WorkspaceRepo } from '@docmost/db/repos/workspace/workspace.repo';
import { TokenService } from '../../auth/services/token.service';
import { ApiKey, User, Workspace } from '@docmost/db/types/entity.types';
import { JwtApiKeyPayload } from '../../auth/dto/jwt-payload';
import { isUserDisabled } from '../../../common/helpers';
import { CreateApiKeyDto } from '../dto/create-api-key.dto';
import {
  DEFAULT_API_KEY_EXPIRY_DAYS,
  MAX_API_KEYS_PER_USER,
} from '../api-key.constants';

const SECONDS_PER_DAY = 24 * 60 * 60;

export interface CreatedApiKey {
  apiKey: ApiKey;
  /** The signed token. Returned once on creation and never persisted in plain form. */
  token: string;
}

export interface ApiKeyPrincipal {
  user: User;
  workspace: Workspace;
}

@Injectable()
export class ApiKeyService {
  constructor(
    private readonly apiKeyRepo: ApiKeyRepo,
    private readonly userRepo: UserRepo,
    private readonly workspaceRepo: WorkspaceRepo,
    private readonly tokenService: TokenService,
  ) {}

  async createApiKey(
    user: User,
    workspaceId: string,
    dto: CreateApiKeyDto,
  ): Promise<CreatedApiKey> {
    const existing = await this.apiKeyRepo.findByUser(user.id, workspaceId);
    if (existing.length >= MAX_API_KEYS_PER_USER) {
      throw new BadRequestException(
        `You can have at most ${MAX_API_KEYS_PER_USER} active API keys.`,
      );
    }

    const expiresInDays = dto.expiresInDays ?? DEFAULT_API_KEY_EXPIRY_DAYS;
    const expiresAt = new Date(Date.now() + expiresInDays * SECONDS_PER_DAY * 1000);

    const apiKey = await this.apiKeyRepo.insertApiKey({
      name: dto.name,
      creatorId: user.id,
      workspaceId,
      expiresAt,
    });

    // The token IS the credential: a signed JWT carrying the apiKeyId. The DB
    // row only holds metadata + the revocation flag (deletedAt). The token's
    // JWT expiry is kept in sync with the row's expiresAt.
    const token = await this.tokenService.generateApiToken({
      apiKeyId: apiKey.id,
      user,
      workspaceId,
      expiresIn: expiresInDays * SECONDS_PER_DAY,
    });

    return { apiKey, token };
  }

  async listApiKeys(userId: string, workspaceId: string): Promise<ApiKey[]> {
    return this.apiKeyRepo.findByUser(userId, workspaceId);
  }

  async revokeApiKey(apiKeyId: string, workspaceId: string): Promise<void> {
    await this.apiKeyRepo.revoke(apiKeyId, workspaceId);
  }

  /**
   * Resolves an API-key token payload to its principal. This is the contract
   * `JwtStrategy.validateApiKey` and the MCP auth guard depend on.
   *
   * The JWT signature + expiry are already enforced by the caller (passport /
   * TokenService.verifyJwt) before this runs; here we enforce revocation,
   * row-level expiry, and account state.
   */
  async validateApiKey(payload: JwtApiKeyPayload): Promise<ApiKeyPrincipal> {
    const apiKey = await this.apiKeyRepo.findActiveById(payload.apiKeyId);
    if (!apiKey || apiKey.workspaceId !== payload.workspaceId) {
      throw new UnauthorizedException('Invalid API key');
    }

    if (apiKey.expiresAt && apiKey.expiresAt.getTime() < Date.now()) {
      throw new UnauthorizedException('API key has expired');
    }

    const user = await this.userRepo.findById(payload.sub, payload.workspaceId);
    if (!user || isUserDisabled(user)) {
      throw new ForbiddenException('User is not active');
    }

    const workspace = await this.workspaceRepo.findById(payload.workspaceId);
    if (!workspace) {
      throw new UnauthorizedException('Workspace not found');
    }

    // Best-effort usage tracking; never block auth on it.
    this.apiKeyRepo
      .updateApiKey({ lastUsedAt: new Date() }, apiKey.id)
      .catch(() => undefined);

    return { user, workspace };
  }
}

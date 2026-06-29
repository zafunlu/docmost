import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { FastifyRequest } from 'fastify';
import { TokenService } from '../../auth/services/token.service';
import { ApiKeyService } from '../../api-key/services/api-key.service';
import { JwtApiKeyPayload, JwtType } from '../../auth/dto/jwt-payload';
import { extractBearerTokenFromHeader } from '../../../common/helpers';

/**
 * Authenticates MCP requests via an API-key bearer token. The token is a signed
 * JWT (see TokenService.generateApiToken); we verify the signature/expiry, then
 * resolve + authorize the principal through ApiKeyService.
 *
 * On success the principal is attached in the same shape JwtStrategy produces,
 * so `@AuthUser()` / `@AuthWorkspace()` work in the controller.
 */
@Injectable()
export class McpAuthGuard implements CanActivate {
  constructor(
    private readonly tokenService: TokenService,
    private readonly apiKeyService: ApiKeyService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<FastifyRequest>();
    const token = extractBearerTokenFromHeader(req);
    if (!token) {
      throw new UnauthorizedException('Missing API key bearer token');
    }

    let payload: JwtApiKeyPayload;
    try {
      payload = await this.tokenService.verifyJwt(token, JwtType.API_KEY);
    } catch {
      throw new UnauthorizedException('Invalid or expired API key');
    }

    const principal = await this.apiKeyService.validateApiKey(payload);

    (req as any).user = principal;
    (req.raw as any).workspace = principal.workspace;
    (req.raw as any).workspaceId = principal.workspace.id;

    return true;
  }
}

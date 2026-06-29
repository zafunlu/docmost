import {
  BadRequestException,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiKeyService } from './api-key.service';
import { JwtApiKeyPayload } from '../../auth/dto/jwt-payload';
import { MAX_API_KEYS_PER_USER } from '../api-key.constants';

describe('ApiKeyService', () => {
  let service: ApiKeyService;
  let apiKeyRepo: jest.Mocked<any>;
  let userRepo: jest.Mocked<any>;
  let workspaceRepo: jest.Mocked<any>;
  let tokenService: jest.Mocked<any>;

  const workspaceId = 'ws-1';
  const user = {
    id: 'user-1',
    workspaceId,
    deactivatedAt: null,
    deletedAt: null,
  } as any;

  const payload: JwtApiKeyPayload = {
    sub: user.id,
    workspaceId,
    apiKeyId: 'key-1',
    type: 'api_key',
  };

  beforeEach(() => {
    apiKeyRepo = {
      findByUser: jest.fn().mockResolvedValue([]),
      insertApiKey: jest
        .fn()
        .mockResolvedValue({ id: 'key-1', workspaceId, expiresAt: null }),
      findActiveById: jest.fn(),
      updateApiKey: jest.fn().mockResolvedValue(undefined),
      revoke: jest.fn().mockResolvedValue(undefined),
    };
    userRepo = { findById: jest.fn().mockResolvedValue(user) };
    workspaceRepo = {
      findById: jest.fn().mockResolvedValue({ id: workspaceId }),
    };
    tokenService = {
      generateApiToken: jest.fn().mockResolvedValue('signed.jwt.token'),
    };

    service = new ApiKeyService(
      apiKeyRepo,
      userRepo,
      workspaceRepo,
      tokenService,
    );
  });

  describe('createApiKey', () => {
    it('persists a key and returns a one-time token', async () => {
      const result = await service.createApiKey(user, workspaceId, {
        name: 'CI key',
      });

      expect(apiKeyRepo.insertApiKey).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'CI key', creatorId: user.id, workspaceId }),
      );
      expect(tokenService.generateApiToken).toHaveBeenCalledWith(
        expect.objectContaining({ apiKeyId: 'key-1', workspaceId }),
      );
      expect(result.token).toBe('signed.jwt.token');
    });

    it('rejects when the per-user key limit is reached', async () => {
      apiKeyRepo.findByUser.mockResolvedValue(
        new Array(MAX_API_KEYS_PER_USER).fill({}),
      );

      await expect(
        service.createApiKey(user, workspaceId, { name: 'too many' }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('validateApiKey', () => {
    it('returns the principal and records usage for a valid key', async () => {
      apiKeyRepo.findActiveById.mockResolvedValue({
        id: 'key-1',
        workspaceId,
        expiresAt: new Date(Date.now() + 60_000),
      });

      const principal = await service.validateApiKey(payload);

      expect(principal.user).toBe(user);
      expect(principal.workspace).toEqual({ id: workspaceId });
      expect(apiKeyRepo.updateApiKey).toHaveBeenCalledWith(
        expect.objectContaining({ lastUsedAt: expect.any(Date) }),
        'key-1',
      );
    });

    it('rejects a revoked or unknown key', async () => {
      apiKeyRepo.findActiveById.mockResolvedValue(undefined);
      await expect(service.validateApiKey(payload)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('rejects a key whose workspace does not match the token', async () => {
      apiKeyRepo.findActiveById.mockResolvedValue({
        id: 'key-1',
        workspaceId: 'other-ws',
        expiresAt: null,
      });
      await expect(service.validateApiKey(payload)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('rejects an expired key', async () => {
      apiKeyRepo.findActiveById.mockResolvedValue({
        id: 'key-1',
        workspaceId,
        expiresAt: new Date(Date.now() - 1_000),
      });
      await expect(service.validateApiKey(payload)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('rejects when the owning user is disabled', async () => {
      apiKeyRepo.findActiveById.mockResolvedValue({
        id: 'key-1',
        workspaceId,
        expiresAt: null,
      });
      userRepo.findById.mockResolvedValue({
        ...user,
        deactivatedAt: new Date(),
      });
      await expect(service.validateApiKey(payload)).rejects.toThrow(
        ForbiddenException,
      );
    });
  });
});

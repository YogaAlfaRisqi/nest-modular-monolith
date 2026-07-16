import type { RefreshTokenEntity } from '../entities/refresh-token.entity.js';

export const REFRESH_TOKEN_REPOSITORY = Symbol('REFRESH_TOKEN_REPOSITORY');

export interface IRefreshTokenRepository {
  save(token: RefreshTokenEntity): Promise<void>;
  findByTokenHash(tokenHash: string): Promise<RefreshTokenEntity | null>;
  revokeAllByUserId(userId: string): Promise<void>;
}

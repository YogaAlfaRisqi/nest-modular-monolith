import { Inject, Injectable } from '@nestjs/common';
import {
  REFRESH_TOKEN_REPOSITORY,
  type IRefreshTokenRepository,
} from '../../domain/repositories/refresh-token.repository.interface.js';
import {
  TOKEN_HASHER,
  type ITokenHasher,
} from '../../domain/repositories/token-hasher.interface.js';

export type LogoutInput = {
  refreshToken: string;
};

/**
 * LogoutUseCase — revoke SATU refresh token (device yang sedang logout).
 * Sengaja idempotent & tidak melempar error kalau token tidak ketemu/sudah
 * revoked — logout tidak boleh gagal cuma karena token sudah tidak valid,
 * hasil akhirnya sama saja (user tidak lagi bisa refresh pakai token itu).
 */
@Injectable()
export class LogoutUseCase {
  constructor(
    @Inject(REFRESH_TOKEN_REPOSITORY)
    private readonly refreshTokenRepository: IRefreshTokenRepository,
    @Inject(TOKEN_HASHER) private readonly tokenHasher: ITokenHasher,
  ) {}

  async execute({ refreshToken }: LogoutInput): Promise<void> {
    const tokenHash = this.tokenHasher.hash(refreshToken);
    const existing =
      await this.refreshTokenRepository.findByTokenHash(tokenHash);
    if (!existing) return;

    existing.revoke();
    await this.refreshTokenRepository.save(existing);
  }
}

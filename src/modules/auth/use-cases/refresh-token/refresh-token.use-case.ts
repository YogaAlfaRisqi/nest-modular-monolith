import { Inject, Injectable } from '@nestjs/common';
import { randomUUID, randomBytes } from 'crypto';
import { RefreshTokenEntity } from '../../domain/entities/refresh-token.entity.js';
import {
  REFRESH_TOKEN_REPOSITORY,
  type IRefreshTokenRepository,
} from '../../domain/repositories/refresh-token.repository.interface.js';

import {
  TOKEN_HASHER,
  type ITokenHasher,
} from '../../domain/repositories/token-hasher.interface.js';
import { InvalidRefreshTokenException } from '../../domain/errors/invalid-refresh-token.exception.js';
import { RefreshTokenExpiredException } from '../../domain/errors/refresh-token-expired.exception.js';
import { RefreshTokenRevokedException } from '../../domain/errors/refresh-token-revoked.exception.js';
import { UserAdapter } from '../../adapters/user/user.adapter.js';
import type { IUserAdapter } from '../../adapters/user/user.adapter.interface.js';
import {
  ACCESS_TOKEN_SERVICE,
  type IAccessTokenService,
} from '../../domain/repositories/acces-token.interface.js';

export type RefreshTokenInput = {
  tenantId: string;
  refreshToken: string;
  deviceId?: string;
  deviceName?: string;
  ipAddress?: string;
  userAgent?: string;
};

export type RefreshTokenOutput = {
  accessToken: string;
  refreshToken: string;
};

const REFRESH_TOKEN_TTL_DAYS = 30;

/**
 * RefreshTokenUseCase — pola "rotate on use": setiap kali refresh token
 * dipakai, token lama langsung di-revoke dan diganti token baru. Kalau
 * token yang SUDAH di-revoke dipakai lagi, itu indikasi token theft/replay
 * — seluruh sesi user langsung di-revoke sebagai mitigasi (defense in depth).
 */
@Injectable()
export class RefreshTokenUseCase {
  constructor(
    @Inject(REFRESH_TOKEN_REPOSITORY)
    private readonly refreshTokenRepository: IRefreshTokenRepository,
    @Inject(ACCESS_TOKEN_SERVICE)
    private readonly accessTokenService: IAccessTokenService,
    @Inject(TOKEN_HASHER) private readonly tokenHasher: ITokenHasher,
    @Inject(UserAdapter) private readonly userAdapter: IUserAdapter,
  ) {}

  async execute(input: RefreshTokenInput): Promise<RefreshTokenOutput> {
    const tokenHash = this.tokenHasher.hash(input.refreshToken);
    const existing =
      await this.refreshTokenRepository.findByTokenHash(tokenHash);
    if (!existing) throw new InvalidRefreshTokenException();

    if (existing.isRevoked()) {
      // Kemungkinan token theft — putuskan semua sesi user ini demi keamanan.
      await this.refreshTokenRepository.revokeAllByUserId(existing.userId);
      throw new RefreshTokenRevokedException();
    }

    if (existing.isExpired()) throw new RefreshTokenExpiredException();

    const user = await this.userAdapter.findById(
      input.tenantId,
      existing.userId,
    );
    if (!user) throw new InvalidRefreshTokenException();

    // Rotate: revoke token lama, terbitkan token baru
    existing.revoke();
    await this.refreshTokenRepository.save(existing);

    const accessToken = await this.accessTokenService.sign({
      sub: user.id,
      tenantId: user.tenantId,
      email: user.email,
    });

    const newRefreshTokenPlain = randomBytes(48).toString('hex');
    const newRefreshToken = RefreshTokenEntity.create({
      id: randomUUID(),
      userId: user.id,
      tokenHash: this.tokenHasher.hash(newRefreshTokenPlain),
      expiresAt: new Date(
        Date.now() + REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
      ),
      deviceId: input.deviceId,
      deviceName: input.deviceName,
      ipAddress: input.ipAddress,
      userAgent: input.userAgent,
    });
    await this.refreshTokenRepository.save(newRefreshToken);

    return { accessToken, refreshToken: newRefreshTokenPlain };
  }
}

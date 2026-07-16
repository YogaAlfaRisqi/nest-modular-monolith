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
import { UserAdapter } from '../../adapters/user/user.adapter.js';
import type {
  IUserAdapter,
  AdapterUser,
} from '../../adapters/user/user.adapter.interface.js';
import {
  ACCESS_TOKEN_SERVICE,
  type IAccessTokenService,
} from '../../domain/repositories/acces-token.interface.js';

export type RegisterInput = {
  tenantId: string;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  deviceId?: string;
  deviceName?: string;
  ipAddress?: string;
  userAgent?: string;
};

export type RegisterOutput = {
  user: AdapterUser;
  accessToken: string;
  refreshToken: string;
};

const REFRESH_TOKEN_TTL_DAYS = 30;

@Injectable()
export class RegisterUseCase {
  constructor(
    @Inject(REFRESH_TOKEN_REPOSITORY)
    private readonly refreshTokenRepository: IRefreshTokenRepository,
    @Inject(ACCESS_TOKEN_SERVICE)
    private readonly accessTokenService: IAccessTokenService,
    @Inject(TOKEN_HASHER) private readonly tokenHasher: ITokenHasher,
    @Inject(UserAdapter) private readonly userAdapter: IUserAdapter,
  ) {}

  async execute(input: RegisterInput): Promise<RegisterOutput> {
    // 1. Delegasikan pembuatan user ke modul User (bukan modul Auth yang
    //    menulis tabel `users`) — lihat adapters/user/
    const user = await this.userAdapter.createUser({
      tenantId: input.tenantId,
      email: input.email,
      password: input.password,
      firstName: input.firstName,
      lastName: input.lastName,
    });

    // 2. Terbitkan access token + refresh token (langsung login setelah register)
    const accessToken = await this.accessTokenService.sign({
      sub: user.id,
      tenantId: user.tenantId,
      email: user.email,
    });

    const refreshTokenPlain = randomBytes(48).toString('hex');
    const refreshToken = RefreshTokenEntity.create({
      id: randomUUID(),
      userId: user.id,
      tokenHash: this.tokenHasher.hash(refreshTokenPlain),
      expiresAt: new Date(
        Date.now() + REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
      ),
      deviceId: input.deviceId,
      deviceName: input.deviceName,
      ipAddress: input.ipAddress,
      userAgent: input.userAgent,
    });
    await this.refreshTokenRepository.save(refreshToken);

    return { user, accessToken, refreshToken: refreshTokenPlain };
  }
}

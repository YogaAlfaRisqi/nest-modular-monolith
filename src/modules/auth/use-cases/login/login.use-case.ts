import { Inject, Injectable } from '@nestjs/common';
import {
  AdapterUser,
  type IUserAdapter,
} from '../../adapters/user/user.adapter.interface.js';
import { UserAdapter } from '../../adapters/user/user.adapter.js';
import {
  type IRefreshTokenRepository,
  REFRESH_TOKEN_REPOSITORY,
} from '../../domain/repositories/refresh-token.repository.interface.js';
import {
  ACCESS_TOKEN_SERVICE,
  type IAccessTokenService,
} from '../../domain/repositories/acces-token.interface.js';
import {
  type ITokenHasher,
  TOKEN_HASHER,
} from '../../domain/repositories/token-hasher.interface.js';
import { InvalidCredentialsException } from '../../domain/errors/invalid-credential.exception.js';
import { RefreshTokenEntity } from '../../domain/entities/refresh-token.entity.js';
import { randomBytes, randomUUID } from 'crypto';

export type LoginInput = {
  tenantId: string;
  email: string;
  password: string;
  deviceId?: string;
  deviceName?: string;
  ipAddress?: string;
  userAgent?: string;
};

export type LoginOutput = {
  user: AdapterUser;
  accessToken: string;
  refreshToken: string;
};

const REFRESH_TOKEN_TTL_DAYS = 30;

@Injectable()
export class LoginUseCase {
  constructor(
    @Inject(REFRESH_TOKEN_REPOSITORY)
    private readonly refreshTokenRepository: IRefreshTokenRepository,
    @Inject(ACCESS_TOKEN_SERVICE)
    private readonly accessTokenService: IAccessTokenService,
    @Inject(TOKEN_HASHER) private readonly tokenHasher: ITokenHasher,
    @Inject(UserAdapter) private readonly userAdapter: IUserAdapter,
  ) {}
  async execute(input: LoginInput): Promise<LoginOutput> {
    // 1. Verifikasi kredensial lewat modul User — password hash TIDAK PERNAH
    //    keluar dari modul User, Auth cuma dapat true/false + data publik user.
    const user = await this.userAdapter.verifyPassword(
      input.tenantId,
      input.email,
      input.password,
    );
    if (!user) throw new InvalidCredentialsException();

    // 2. Terbitkan token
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

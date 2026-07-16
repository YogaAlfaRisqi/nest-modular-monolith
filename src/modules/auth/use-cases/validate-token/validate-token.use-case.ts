import { Inject, Injectable } from '@nestjs/common';

import { UserAdapter } from '../../adapters/user/user.adapter.js';
import type {
  IUserAdapter,
  AdapterUser,
} from '../../adapters/user/user.adapter.interface.js';
import {
  ACCESS_TOKEN_SERVICE,
  AccessTokenPayload,
  type IAccessTokenService,
} from '../../domain/repositories/acces-token.interface.js';
import { InvalidCredentialsException } from '../../domain/errors/invalid-credential.exception.js';

export type ValidateTokenInput = { accessToken: string };
export type ValidateTokenOutput = {
  payload: AccessTokenPayload;
  user: AdapterUser;
};

/**
 * ValidateTokenUseCase — dipakai oleh JwtStrategy (Passport) untuk setiap
 * request ke endpoint terproteksi. Selain verifikasi signature/expiry JWT,
 * use-case ini SENGAJA ikut cek user masih ada & valid di modul User —
 * supaya user yang di-deactivate langsung kehilangan akses meski access
 * token-nya belum expired (JWT stateless tidak otomatis tahu perubahan ini).
 */
@Injectable()
export class ValidateTokenUseCase {
  constructor(
    @Inject(ACCESS_TOKEN_SERVICE)
    private readonly accessTokenService: IAccessTokenService,
    @Inject(UserAdapter) private readonly userAdapter: IUserAdapter,
  ) {}

  async execute({
    accessToken,
  }: ValidateTokenInput): Promise<ValidateTokenOutput> {
    let payload: AccessTokenPayload;
    try {
      payload = await this.accessTokenService.verify(accessToken);
    } catch {
      throw new InvalidCredentialsException();
    }

    const user = await this.userAdapter.findById(payload.tenantId, payload.sub);
    if (!user || user.status !== 'ACTIVE')
      throw new InvalidCredentialsException();

    return { payload, user };
  }
}

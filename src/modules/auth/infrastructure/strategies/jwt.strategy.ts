import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserAdapter } from '../../adapters/user/user.adapter.js';
import type { IUserAdapter } from '../../adapters/user/user.adapter.interface.js';
import { AccessTokenPayload } from '../../domain/repositories/acces-token.interface.js';

/**
 * JwtStrategy — dipakai `JwtAuthGuard` (`AuthGuard('jwt')`) untuk endpoint
 * terproteksi di modul LAIN (mis. `@UseGuards(JwtAuthGuard)` di controller
 * modul User/Role). Passport otomatis extract token dari header
 * `Authorization: Bearer <token>` DAN memverifikasi signature+expiry
 * sebelum `validate()` di bawah ini dipanggil — `payload` di parameter
 * sudah terjamin valid secara kriptografis.
 *
 * Kita TIDAK pakai `ValidateTokenUseCase` di sini (meski secara konsep
 * mirip) supaya JWT tidak diverifikasi dua kali (sekali oleh Passport,
 * sekali lagi manual) — cukup lanjutkan pengecekan status user via
 * `UserAdapter` memakai payload yang Passport sudah percaya.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(@Inject(UserAdapter) private readonly userAdapter: IUserAdapter) {
    // super({
    //   jwtF
    // });
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_ACCESS_SECRET ?? 'CHANGE_ME_IN_ENV',
    });
  }

  async validate(payload: AccessTokenPayload) {
    const user = await this.userAdapter.findById(payload.tenantId, payload.sub);
    if (!user || user.status !== 'ACTIVE') {
      throw new UnauthorizedException(
        'Token tidak valid atau user tidak aktif',
      );
    }
    return { userId: user.id, tenantId: user.tenantId, email: user.email };
  }
}

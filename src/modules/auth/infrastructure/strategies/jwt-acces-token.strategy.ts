import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  AccessTokenPayload,
  type IAccessTokenService,
} from '../../domain/repositories/acces-token.interface.js';

/**
 * JwtAccessTokenStrategy — satu-satunya tempat di modul ini yang tahu
 * soal `@nestjs/jwt`. Use-case (Register/Login/RefreshToken/ValidateToken)
 * cuma kenal `IAccessTokenService`, tidak pernah import `JwtService`
 * langsung. Ganti library JWT nanti cukup ganti file ini.
 */
@Injectable()
export class JwtAccessTokenStrategy implements IAccessTokenService {
  constructor(private readonly jwtService: JwtService) {}

  async sign(payload: AccessTokenPayload): Promise<string> {
    return this.jwtService.signAsync(payload);
  }

  async verify(token: string): Promise<AccessTokenPayload> {
    return this.jwtService.verifyAsync<AccessTokenPayload>(token);
  }
}

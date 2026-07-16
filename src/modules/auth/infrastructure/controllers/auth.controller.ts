import {
  Body,
  Controller,
  Post,
  Req,
  UnprocessableEntityException,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import type { Request } from 'express';
import { RegisterUseCase } from '../../use-cases/register/register.use-case.js';
import { LoginUseCase } from '../../use-cases/login/login.use-case.js';
import { LogoutUseCase } from '../../use-cases/logout/logout.use-case.js';
import { RefreshTokenUseCase } from '../../use-cases/refresh-token/refresh-token.use-case.js';
import { RegisterDto } from '../dto/register.dto.js';
import { LoginDto } from '../dto/login.dto.js';
import { RefreshTokenDto } from '../dto/refresh-token.dto.js';
import { InvalidCredentialsException } from '../../domain/errors/invalid-credentials.exception.js';
import { InvalidRefreshTokenException } from '../../domain/errors/invalid-refresh-token.exception.js';
import { RefreshTokenExpiredException } from '../../domain/errors/refresh-token-expired.exception.js';
import { RefreshTokenRevokedException } from '../../domain/errors/refresh-token-revoked.exception.js';

/**
 * AuthController — satu-satunya bagian modul ini yang tahu soal HTTP.
 * `tenantId` diambil dari header `x-tenant-id` (belum ada session/JWT di
 * titik register/login, jadi tidak bisa ambil dari `req.user`).
 */
@Controller('auth')
export class AuthController {
  constructor(
    private readonly registerUseCase: RegisterUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly logoutUseCase: LogoutUseCase,
    private readonly refreshTokenUseCase: RefreshTokenUseCase,
  ) {}

  //   @Post('register')
  //   async register(@Req() req: Request, @Body() dto: RegisterDto) {
  //     try {
  //       const result = await this.registerUseCase.execute({
  //         tenantId: this.extractTenantId(req),
  //         ...dto,
  //         ...this.extractRequestMeta(req),
  //       });
  //       return result;
  //     } catch (err) {
  //       throw this.mapError(err);
  //     }
  //   }

  @Post('login')
  async login(@Req() req: Request, @Body() dto: LoginDto) {
    try {
      const result = await this.loginUseCase.execute({
        tenantId: this.extractTenantId(req),
        ...dto,
        ...this.extractRequestMeta(req),
      });
      return result;
    } catch (err) {
      throw this.mapError(err);
    }
  }

  //   @Post('refresh')
  //   async refresh(@Req() req: Request, @Body() dto: RefreshTokenDto) {
  //     try {
  //       const result = await this.refreshTokenUseCase.execute({
  //         tenantId: this.extractTenantId(req),
  //         refreshToken: dto.refreshToken,
  //         ...this.extractRequestMeta(req),
  //       });
  //       return result;
  //     } catch (err) {
  //       throw this.mapError(err);
  //     }
  //   }

  //   @Post('logout')
  //   async logout(@Body() dto: RefreshTokenDto): Promise<{ success: true }> {
  //     await this.logoutUseCase.execute({ refreshToken: dto.refreshToken });
  //     return { success: true };
  //   }

  //   private extractTenantId(req: Request): string {
  //     const tenantId =
  //       (req as unknown as { user?: { tenantId?: string } }).user?.tenantId ??
  //       (req.headers['x-tenant-id'] as string | undefined);

  //     if (!tenantId) {
  //       throw new UnprocessableEntityException(
  //         'Tenant tidak teridentifikasi pada request ini',
  //       );
  //     }
  //     return tenantId;
  //   }

  private extractRequestMeta(req: Request) {
    return {
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'] as string | undefined,
    };
  }

  private mapError(err: unknown) {
    if (err instanceof InvalidCredentialsException)
      return new UnauthorizedException(err.message);
    if (err instanceof InvalidRefreshTokenException)
      return new UnauthorizedException(err.message);
    if (err instanceof RefreshTokenExpiredException)
      return new UnauthorizedException(err.message);
    if (err instanceof RefreshTokenRevokedException)
      return new UnauthorizedException(err.message);
    // UserAlreadyExistsException dari modul User (lewat adapter saat Register)
    if (err instanceof Error && err.name === 'UserAlreadyExistsException') {
      return new ConflictException(err.message);
    }
    if (err instanceof Error && err.name === 'InvalidTenantException') {
      return new NotFoundException(err.message);
    }
    return err;
  }
}

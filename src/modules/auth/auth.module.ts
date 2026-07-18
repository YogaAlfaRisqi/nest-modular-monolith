import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { PrismaModule } from '../../infra/prisma/prisma.module.js';
import { AuthController } from './infrastructure/controllers/auth.controller.js';
import { RefreshTokenPrismaRepository } from './infrastructure/repositories/refresh-token.prisma.repository.js';
import { JwtStrategy } from './infrastructure/strategies/jwt.strategy.js';
import { JwtAuthGuard } from './infrastructure/guards/jwt-auth.guard.js';
import { TOKEN_HASHER } from './domain/repositories/token-hasher.interface.js';
import { UserAdapter } from './adapters/user/user.adapter.js';
import { RegisterUseCase } from './use-cases/register/register.use-case.js';
import { LoginUseCase } from './use-cases/login/login.use-case.js';
import { RefreshTokenUseCase } from './use-cases/refresh-token/refresh-token.use-case.js';
import { ValidateTokenUseCase } from './use-cases/validate-token/validate-token.use-case.js';
import { REFRESH_TOKEN_REPOSITORY } from './domain/repositories/refresh-token.repository.interface.js';
import { JwtAccessTokenStrategy } from './infrastructure/strategies/jwt-acces-token.strategy.js';
import { ACCESS_TOKEN_SERVICE } from './domain/repositories/acces-token.interface.js';
import { Sha256TokenHasherStrategy } from './infrastructure/strategies/sha256-token-ghasher.strategy.js';
import { LogoutUseCase } from './use-cases/logout/logout-use-case.js';
import { UserModule } from '../user/user.module.js';

@Module({
  imports: [
    PrismaModule,
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_ACCESS_SECRET ?? 'CHANGE_ME_IN_ENV',
      // signOptions: { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? '15m' },
    }),
    UserModule,
  ],
  controllers: [AuthController],
  providers: [
    // Binding port -> implementasi
    {
      provide: REFRESH_TOKEN_REPOSITORY,
      useClass: RefreshTokenPrismaRepository,
    },
    { provide: ACCESS_TOKEN_SERVICE, useClass: JwtAccessTokenStrategy },
    { provide: TOKEN_HASHER, useClass: Sha256TokenHasherStrategy },

    // Adapter lintas modul ke User — token USER_PUBLIC_SERVICE di-provide
    // oleh UserModule, wajib di-import bareng AuthModule di AppModule.
    UserAdapter,

    // Passport strategy & guard (dipakai modul lain lewat JwtAuthGuard)
    JwtStrategy,
    JwtAuthGuard,
    // Use-cases
    RegisterUseCase,
    LoginUseCase,
    LogoutUseCase,
    RefreshTokenUseCase,
    ValidateTokenUseCase,
  ],
  exports: [JwtAuthGuard, ValidateTokenUseCase],
})
export class AuthModule {}

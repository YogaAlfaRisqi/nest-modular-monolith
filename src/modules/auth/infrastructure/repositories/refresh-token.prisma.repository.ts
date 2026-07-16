import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../infra/prisma/prisma.service.js';
import { RefreshTokenEntity } from '../../domain/entities/refresh-token.entity.js';
import type { IRefreshTokenRepository } from '../../domain/repositories/refresh-token.repository.interface.js';
import { RefreshTokenMapper } from '../mappers/refresh-token.mapper.js';

@Injectable()
export class RefreshTokenPrismaRepository implements IRefreshTokenRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(token: RefreshTokenEntity): Promise<void> {
    const data = RefreshTokenMapper.toPersistence(token);

    await this.prisma.refreshToken.upsert({
      where: { id: data.id },
      create: data,
      update: {
        revokedAt: data.revokedAt,
      },
    });
  }

  async findByTokenHash(tokenHash: string): Promise<RefreshTokenEntity | null> {
    const raw = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
    });
    return raw ? RefreshTokenMapper.toDomain(raw) : null;
  }

  async revokeAllByUserId(userId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}

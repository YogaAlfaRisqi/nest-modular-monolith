import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../../generated/prisma/client.js';
import { UserEntity } from '../../domain/entities/user.entity.js';
import {
  FindAllUsersParams,
  FindAllUsersResult,
  IUserRepository,
} from '../../domain/repositories/user.repository.interface.js';

import { PrismaService } from '../../../../infra/prisma/prisma.service.js';
import { UserMapper } from '../mappers/user.mapper.js';

@Injectable()
export class UserPrismaRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(user: UserEntity): Promise<void> {
    const data = UserMapper.toPersistence(user);

    await this.prisma.user.upsert({
      where: { id: data.id },
      create: data,
      update: {
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
        displayName: data.displayName,
        avatarUrl: data.avatarUrl,
        status: data.status,
        emailVerifiedAt: data.emailVerifiedAt,
        lastLoginAt: data.lastLoginAt,
        version: data.version,
        deletedAt: data.deletedAt,
        updatedBy: data.updatedBy,
        deletedBy: data.deletedBy,
      },
    });
  }

  async findById(tenantId: string, id: string): Promise<UserEntity | null> {
    const raw = await this.prisma.user.findFirst({
      where: { id, tenantId, deletedAt: null },
    });
    return raw ? UserMapper.toDomain(raw) : null;
  }

  async findByEmail(
    tenantId: string,
    email: string,
  ): Promise<UserEntity | null> {
    const raw = await this.prisma.user.findFirst({
      where: { tenantId, email: email.toLowerCase().trim(), deletedAt: null },
    });
    return raw ? UserMapper.toDomain(raw) : null;
  }

  async existsByEmail(tenantId: string, email: string): Promise<boolean> {
    const count = await this.prisma.user.count({
      where: { tenantId, email: email.toLowerCase().trim(), deletedAt: null },
    });
    return count > 0;
  }

  async findAll(
    tenantId: string,
    params: FindAllUsersParams,
  ): Promise<FindAllUsersResult> {
    const where: Prisma.UserWhereInput = {
      tenantId,
      deletedAt: null,
      ...(params.status
        ? { status: UserMapper.toPrismaStatus(params.status) }
        : {}),
      ...(params.search
        ? {
            OR: [
              { email: { contains: params.search, mode: 'insensitive' } },
              { firstName: { contains: params.search, mode: 'insensitive' } },
              { lastName: { contains: params.search, mode: 'insensitive' } },
              { displayName: { contains: params.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        skip: (params.page - 1) * params.limit,
        take: params.limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return { data: rows.map(UserMapper.toDomain), total };
  }
}

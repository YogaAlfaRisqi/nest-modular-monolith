import {
  User as PrismaUser,
  UserStatus as PrismaUserStatus,
} from '../../../../generated/prisma/client.js';
import { UserEntity, UserStatus } from '../../domain/entities/user.entity.js';
import { UserResponseDto } from '../dto/user-response.dto.js';

/**
 * UserMapper — satu-satunya tempat yang boleh "menerjemahkan" antara tipe
 * Prisma (infrastructure) dan tipe domain. Termasuk konversi enum
 * `PrismaUserStatus` <-> `UserStatus` (domain), karena keduanya
 * didefinisikan terpisah (lihat domain/entities/user.entity.ts) agar
 * domain tidak bergantung pada `generated/prisma`.
 */
export class UserMapper {
  static toDomainStatus(status: PrismaUserStatus): UserStatus {
    return status as unknown as UserStatus; // aman: value string identik di kedua enum
  }

  static toPrismaStatus(status: UserStatus): PrismaUserStatus {
    return status as unknown as PrismaUserStatus;
  }

  static toDomain(raw: PrismaUser): UserEntity {
    return UserEntity.fromPersistence({
      id: raw.id,
      tenantId: raw.tenantId,
      email: raw.email,
      password: raw.password,
      firstName: raw.firstName,
      lastName: raw.lastName,
      displayName: raw.displayName,
      avatarUrl: raw.avatarUrl,
      status: UserMapper.toDomainStatus(raw.status),
      emailVerifiedAt: raw.emailVerifiedAt,
      lastLoginAt: raw.lastLoginAt,
      version: raw.version,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      deletedAt: raw.deletedAt,
      createdBy: raw.createdBy,
      updatedBy: raw.updatedBy,
      deletedBy: raw.deletedBy,
    });
  }

  static toPersistence(entity: UserEntity) {
    const props = entity.toPersistence();
    return {
      id: props.id,
      tenantId: props.tenantId,
      email: props.email,
      password: props.password,
      firstName: props.firstName,
      lastName: props.lastName,
      displayName: props.displayName,
      avatarUrl: props.avatarUrl,
      status: UserMapper.toPrismaStatus(props.status),
      emailVerifiedAt: props.emailVerifiedAt,
      lastLoginAt: props.lastLoginAt,
      version: props.version,
      createdAt: props.createdAt,
      updatedAt: props.updatedAt,
      deletedAt: props.deletedAt,
      createdBy: props.createdBy,
      updatedBy: props.updatedBy,
      deletedBy: props.deletedBy,
    };
  }

  static toResponse(entity: UserEntity): UserResponseDto {
    return {
      id: entity.id,
      tenantId: entity.tenantId,
      email: entity.email,
      firstName: entity.firstName,
      lastName: entity.lastName,
      displayName: entity.displayName,
      avatarUrl: entity.avatarUrl,
      status: entity.status,
      emailVerifiedAt: entity.emailVerifiedAt,
      lastLoginAt: entity.lastLoginAt,
      version: entity.version,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}

import { User as PrismaUser, UserRole, Role } from '@prisma/client';
import { UserEntity } from '../../domain/entities/user.entity';

type PrismaUserWithRoles = PrismaUser & {
  userRoles: (UserRole & { role: Role })[];
};

export type UserResponse = {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  roles: { id: string; name: string }[];
  createdAt: string;
  updatedAt: string;
  // passwordHash TIDAK disertakan — keamanan
};

export class UserMapper {
  /** Prisma record → Domain entity */
  static toDomain(record: PrismaUserWithRoles): UserEntity {
    return UserEntity.reconstitute({
      id: record.id,
      name: record.name,
      email: record.email,
      passwordHash: record.passwordHash,
      isActive: record.isActive,
      roles: record.userRoles.map((ur) => ur.roleId),
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }

  /** Domain entity → Prisma create/update input */
  static toPrisma(user: UserEntity): Omit<PrismaUser, 'createdAt'> & { updatedAt: Date } {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      passwordHash: user.getPasswordHash(),
      isActive: user.isActive,
      updatedAt: user.updatedAt,
    };
  }

  /** Domain entity → HTTP Response (tanpa data sensitif) */
  static toResponse(user: UserEntity): UserResponse {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      isActive: user.isActive,
      roles: user.roles.map((roleId) => ({ id: roleId, name: '' })),
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
      // passwordHash TIDAK disertakan
    };
  }
}
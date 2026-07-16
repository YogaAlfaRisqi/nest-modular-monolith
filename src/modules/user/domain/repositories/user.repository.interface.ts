import { UserEntity, UserStatus } from '../entities/user.entity.js';

export type FindAllUsersParams = {
  page: number;
  limit: number;
  search?: string;
  status?: UserStatus;
};

export type FindAllUsersResult = {
  data: UserEntity[];
  total: number;
};

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

/**
 * IUserRepository — kontrak persistensi User. Use-case hanya bergantung
 * pada interface ini, tidak pernah pada Prisma client secara langsung.
 * Diimplementasikan oleh `infrastructure/repositories/user.prisma.repository.ts`.
 */
export interface IUserRepository {
  save(user: UserEntity): Promise<void>;
  findById(tenantId: string, id: string): Promise<UserEntity | null>;
  findByEmail(tenantId: string, email: string): Promise<UserEntity | null>;
  existsByEmail(tenantId: string, email: string): Promise<boolean>;
  findAll(
    tenantId: string,
    params: FindAllUsersParams,
  ): Promise<FindAllUsersResult>;
}

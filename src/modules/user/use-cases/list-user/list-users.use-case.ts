// use-cases/list-users/list-users.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import {
  USER_REPOSITORY,
  type IUserRepository,
} from '../../domain/repositories/user.repository.interface.js';
import type {
  UserEntity,
  UserStatus,
} from '../../domain/entities/user.entity.js';

export type ListUsersInput = {
  tenantId: string;
  page?: number;
  limit?: number;
  search?: string;
  status?: UserStatus;
};

export type ListUsersOutput = {
  data: UserEntity[];
  meta: { page: number; limit: number; total: number; totalPages: number };
};

@Injectable()
export class ListUsersUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
  ) {}

  async execute(input: ListUsersInput): Promise<ListUsersOutput> {
    const page = input.page && input.page > 0 ? input.page : 1;
    const limit =
      input.limit && input.limit > 0 ? Math.min(input.limit, 100) : 20;

    const { data, total } = await this.userRepository.findAll(input.tenantId, {
      page,
      limit,
      search: input.search,
      status: input.status,
    });

    return {
      data,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    };
  }
}

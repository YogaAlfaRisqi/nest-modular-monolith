import { Inject, Injectable } from '@nestjs/common';
import { UserEntity } from '../../domain/entities/user.entity.js';
import {
  type IUserRepository,
  USER_REPOSITORY,
} from '../../domain/repositories/user.repository.interface.js';
import { UserNotFoundException } from '../../domain/errors/user-not-found.exception.js';

export type GetUserInput = { tenantId: string; id: string };
@Injectable()
export class GetUsersUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
  ) {}

  async execute({ tenantId, id }: GetUserInput): Promise<UserEntity> {
    const user = await this.userRepository.findById(tenantId, id);
    if (!user) throw new UserNotFoundException(id);
    return user;
  }
}

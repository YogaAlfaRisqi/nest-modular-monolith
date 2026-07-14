import { Inject, Injectable } from '@nestjs/common';
import {
  type IUserRepository,
  USER_REPOSITORY,
} from '../../domain/repositories/user.repository.interface.js';
import { UserEntity } from '../../domain/entities/user.entity.js';
import { UserNotFoundException } from '../../domain/errors/user-not-found.exception.js';
import { UserAlreadyExistsException } from '../../domain/errors/user-already-exist.exception.js';

export type UpdateUserInput = {
  tenantId: string;
  id: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  displayName?: string;
  avatarUrl?: string;
  updatedBy?: string;
};

@Injectable()
export class UpdateUserUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
  ) {}

  async execute(input: UpdateUserInput): Promise<UserEntity> {
    const user = await this.userRepository.findById(input.tenantId, input.id);
    if (!user) throw new UserNotFoundException(input.id);

    if (input.email && input.email.toLowerCase() !== user.email) {
      const emailTaken = await this.userRepository.existsByEmail(
        input.tenantId,
        input.email,
      );
      if (emailTaken) throw new UserAlreadyExistsException(input.email);
    }

    user.updateProfile({
      email: input.email,
      firstName: input.firstName,
      lastName: input.lastName,
      displayName: input.displayName,
      avatarUrl: input.avatarUrl,
      updatedBy: input.updatedBy,
    });

    await this.userRepository.save(user);

    return user;
  }
}

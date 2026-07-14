import { Inject, Injectable } from '@nestjs/common';
import {
  type IUserRepository,
  USER_REPOSITORY,
} from '../../domain/repositories/user.repository.interface.js';
import { UserNotFoundException } from '../../domain/errors/user-not-found.exception.js';
import { UserAlreadyDeactivatedException } from '../../domain/errors/user-already-deactivated.exception.js';
import { UserStatus } from '../../domain/entities/user.entity.js';

export type DeactivateUserInput = {
  tenantId: string;
  id: string;
  deactivatedBy?: string;
};

/**
 * DeactivateUserUseCase — mengubah status jadi SUSPENDED. Ini BUKAN soft
 * delete (baris tetap ada, `deletedAt` tetap null); idempotency dijaga
 * oleh domain entity (`UserEntity.deactivate()` melempar jika sudah nonaktif).
 */
@Injectable()
export class DeactivateUserUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
  ) {}

  async execute({
    tenantId,
    id,
    deactivatedBy,
  }: DeactivateUserInput): Promise<void> {
    const user = await this.userRepository.findById(tenantId, id);
    if (!user) throw new UserNotFoundException(id);

    if (
      user.status === UserStatus.SUSPENDED ||
      user.status === UserStatus.LOCKED
    ) {
      throw new UserAlreadyDeactivatedException(id);
    }

    user.deactivate(deactivatedBy);

    await this.userRepository.save(user);
  }
}

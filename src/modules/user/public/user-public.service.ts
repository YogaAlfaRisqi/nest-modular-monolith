import { Inject, Injectable } from '@nestjs/common';
// import {
//   IUserRepository,
//   USER_REPOSITORY,
// } from '../domain/repositories/user.repository.interface.js';
import {
  USER_REPOSITORY,
  type IUserRepository,
} from '../domain/repositories/user.repository.interface.js';
import {
  PASSWORD_HASHER,
  type IPasswordHasher,
} from '../domain/repositories/password-hasher.interface.js';
import {
  IUserPublicService,
  PublicUser,
} from './user-public.service.interface.js';
import { UserEntity } from '../domain/entities/user.entity.js';

@Injectable()
export class UserPublicService implements IUserPublicService {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: IPasswordHasher,
  ) {}

  async findById(tenantId: string, id: string): Promise<PublicUser | null> {
    const user = await this.userRepository.findById(tenantId, id);
    return user ? this.toPublic(user) : null;
  }

  async findByEmail(
    tenantId: string,
    email: string,
  ): Promise<PublicUser | null> {
    const user = await this.userRepository.findByEmail(tenantId, email);
    return user ? this.toPublic(user) : null;
  }

  async existsByEmail(tenantId: string, email: string): Promise<boolean> {
    return this.userRepository.existsByEmail(tenantId, email);
  }

  async verifyPassword(
    tenantId: string,
    email: string,
    plainPassword: string,
  ): Promise<PublicUser | null> {
    const user = await this.userRepository.findByEmail(tenantId, email);
    if (!user) return null;

    const valid = await this.passwordHasher.compare(
      plainPassword,
      user.password,
    );
    return valid ? this.toPublic(user) : null;
  }

  private toPublic(user: UserEntity): PublicUser {
    return {
      id: user.id,
      tenantId: user.tenantId,
      email: user.email,
      displayName: user.displayName,
      status: user.status,
    };
  }
}

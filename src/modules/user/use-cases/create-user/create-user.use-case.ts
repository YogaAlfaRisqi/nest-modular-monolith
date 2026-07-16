import { Inject, Injectable } from '@nestjs/common';
// import {
//   IUserRepository,
//   USER_REPOSITORY,
// } from '../../domain/repositories/user.repository.interface.js';
// import {
//   IPasswordHasher,
//   PASSWORD_HASHER,
// } from '../../domain/repositories/password-hasher.interface.js';
import { TenantAdapter } from '../../adapters/tenant/tenant.adapter.js';
import type { ITenantAdapter } from '../../adapters/tenant/tenant.adapter.interface.js';
import { UserEntity } from '../../domain/entities/user.entity.js';
import { InvalidTenantException } from '../../domain/errors/invalid-tenant.exception.js';
import {
  USER_REPOSITORY,
  type IUserRepository,
} from '../../domain/repositories/user.repository.interface.js';
import {
  PASSWORD_HASHER,
  type IPasswordHasher,
} from '../../domain/repositories/password-hasher.interface.js';
import { randomUUID } from 'crypto';
import { UserAlreadyExistsException } from '../../domain/errors/user-already-exist.exception.js';

export type CreateUserInput = {
  tenantId: string;
  email: string;
  password: string; // plain text — akan di-hash di sini
  firstName?: string;
  lastName?: string;
  displayName?: string;
  avatarUrl?: string;
  createdBy?: string;
};

@Injectable()
export class CreateUserUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: IPasswordHasher,
    @Inject(TenantAdapter) private readonly tenantAdapter: ITenantAdapter,
  ) {}

  async execute(input: CreateUserInput): Promise<UserEntity> {
    // 1. Validasi tenant lewat adapter (bukan FK) — lihat adapters/tenant/
    const tenantValid = await this.tenantAdapter.isActiveTenant(input.tenantId);
    if (!tenantValid) throw new InvalidTenantException(input.tenantId);

    // 2. Cek duplikasi email dalam tenant yang sama
    const exists = await this.userRepository.existsByEmail(
      input.tenantId,
      input.email,
    );
    if (exists) throw new UserAlreadyExistsException(input.email);

    // 3. Hash password lewat port IPasswordHasher (implementasi ada di infra/strategies)
    const passwordHash = await this.passwordHasher.hash(input.password);

    // 4. Buat entity baru
    const user = UserEntity.create({
      id: randomUUID(),
      tenantId: input.tenantId,
      email: input.email,
      passwordHash,
      firstName: input.firstName,
      lastName: input.lastName,
      displayName: input.displayName,
      avatarUrl: input.avatarUrl,
      createdBy: input.createdBy,
    });

    // 5. Simpan ke database
    await this.userRepository.save(user);

    return user;
  }
}

import { Inject, Injectable } from '@nestjs/common';
import {
  type IUserRepository,
  USER_REPOSITORY,
} from '../../domain/repositories/user.repository.interface.js';
import { type IRoleAdapter } from '../../adapters/role/role.adapter.interface.js';
import { RoleAdapter } from '../../adapters/role/role.adapter.js';
import { UserNotFoundException } from '../../domain/errors/user-not-found.exception.js';
import { InvalidRoleException } from '../../domain/errors/invalid-role.exception.js';

export type AssignRoleInput = {
  tenantId: string;
  userId: string;
  roleId: string;
  assignedBy?: string;
};

/**
 * AssignRoleUseCase — tetap "milik" modul User (sesuai use-case katalog di
 * README), TAPI tabel `user_roles` dimiliki modul Role (lihat schema.prisma:
 * tidak ada FK, dan tabel itu didesain sebagai bagian bounded context RBAC).
 * Use-case ini hanya memvalidasi sisi User (user ada & aktif) lalu
 * mendelegasikan penulisan baris ke modul Role lewat `IRoleAdapter`.
 */
@Injectable()
export class AssignRoleUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    @Inject(RoleAdapter) private readonly roleAdapter: IRoleAdapter,
  ) {}

  async execute(input: AssignRoleInput): Promise<void> {
    // 1. Validasi user exists & aktif (invariant milik domain User)
    const user = await this.userRepository.findById(
      input.tenantId,
      input.userId,
    );
    if (!user) throw new UserNotFoundException(input.userId);
    user.ensureActive();

    // 2. Validasi role exists lewat adapter (invariant milik domain Role,
    //    User tidak berhak asumsikan roleId valid)
    const roleValid = await this.roleAdapter.roleExists(
      input.tenantId,
      input.roleId,
    );
    if (!roleValid) throw new InvalidRoleException(input.roleId);

    // 3. Delegasikan penulisan baris `user_roles` ke modul Role (idempotent
    //    di sisi sana)
    await this.roleAdapter.assignRoleToUser({
      tenantId: input.tenantId,
      userId: input.userId,
      roleId: input.roleId,
      assignedBy: input.assignedBy,
    });
  }
}

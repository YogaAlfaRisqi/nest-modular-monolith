import { Module } from '@nestjs/common';
import { UserController } from './infrastructure/controllers/user.controller.js';
import { CreateUserUseCase } from './use-cases/create-user/create-user.use-case.js';
import { UserPrismaRepository } from './infrastructure/repositories/user.prisma.repository.js';
import { BcryptPasswordStrategy } from './infrastructure/strategies/bcrypt-password.strategy.js';
import { USER_REPOSITORY } from './domain/repositories/user.repository.interface.js';
import { PASSWORD_HASHER } from './domain/repositories/password-hasher.interface.js';
import { TenantAdapter } from './adapters/tenant/tenant.adapter.js';
import { RoleAdapter } from './adapters/role/role.adapter.js';
import { GetUsersUseCase } from './use-cases/get-user/get-users.use-case.js';
import { UpdateUserUseCase } from './use-cases/update-user/update-user.use-case.js';
import { DeactivateUserUseCase } from './use-cases/deactivate-user/deactivate-user.use-case.js';
import { AssignRoleUseCase } from './use-cases/assign-role/assign-role.use-case.js';
import { USER_PUBLIC_SERVICE } from './public/user-public.service.interface.js';
import { UserPublicService } from './public/user-public.service.js';
import { PrismaModule } from '../../infra/prisma/prisma.module.js';
import { ListUsersUseCase } from './use-cases/list-user/list-users.use-case.js';

@Module({
  imports: [PrismaModule],
  controllers: [UserController],
  providers: [
    // Binding port -> implementasi
    { provide: USER_REPOSITORY, useClass: UserPrismaRepository },
    { provide: PASSWORD_HASHER, useClass: BcryptPasswordStrategy },

    // Adapters lintas modul (Tenant, Role) — token TENANT_PUBLIC_SERVICE /
    // ROLE_PUBLIC_SERVICE di-provide oleh TenantModule / RoleModule masing-masing
    // saat kedua modul itu di-import ke AppModule.
    TenantAdapter,
    RoleAdapter,

    // Use-cases
    CreateUserUseCase,
    ListUsersUseCase,
    GetUsersUseCase,
    UpdateUserUseCase,
    DeactivateUserUseCase,
    AssignRoleUseCase,

    // Public facade untuk modul lain
    { provide: USER_PUBLIC_SERVICE, useClass: UserPublicService },
  ],
  exports: [USER_PUBLIC_SERVICE],
})
export class UserModule {}

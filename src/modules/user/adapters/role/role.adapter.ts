import { Inject, Injectable, Optional } from '@nestjs/common';
import { IRoleAdapter } from './role.adapter.interface.js';

export interface RolePublicServiceShape {
  exists(tenantId: string, roleId: string): Promise<boolean>;
  assignToUser(input: {
    tenantId: string;
    userId: string;
    roleId: string;
    assignedBy?: string;
  }): Promise<void>;
}

/** Token DI untuk service publik modul Role. Ganti sesuai token asli saat modul Role di-import. */
export const ROLE_PUBLIC_SERVICE = Symbol('ROLE_PUBLIC_SERVICE');

@Injectable()
export class RoleAdapter implements IRoleAdapter {
  constructor(
    @Optional()
    @Inject(ROLE_PUBLIC_SERVICE)
    private readonly rolePublicService?: RolePublicServiceShape,
  ) {}

  async roleExists(tenantId: string, roleId: string): Promise<boolean> {
    if (!this.rolePublicService) {
      console.warn(
        '[RoleAdapter] ROLE_PUBLIC_SERVICE belum ter-provide — validasi role dilewati.',
      );
      return true;
    }
    return this.rolePublicService.exists(tenantId, roleId);
  }

  async assignRoleToUser(input: {
    tenantId: string;
    userId: string;
    roleId: string;
    assignedBy?: string;
  }): Promise<void> {
    if (!this.rolePublicService) {
      throw new Error(
        '[RoleAdapter] ROLE_PUBLIC_SERVICE belum ter-provide — tidak bisa assign role. ' +
          'Pastikan RoleModule di-import di AppModule.',
      );
    }
    await this.rolePublicService.assignToUser(input);
  }
}

import { Inject, Injectable, Optional } from '@nestjs/common';
import { ITenantAdapter } from './tenant.adapter.interface.js';

/**
 * Bentuk minimal yang dibutuhkan dari `ITenantPublicService` milik modul
 * Tenant. Didefinisikan ulang di sini (bukan diimpor langsung dari
 * `modules/tenant/*`) supaya modul User tidak punya compile-time
 * dependency ke modul Tenant — konsisten dengan aturan komunikasi
 * antar-modul ("Mengimpor dari barrel export (index.ts) modul lain" DIPERBOLEHKAN,
 * tapi tipe di sini sengaja dibuat independen agar adapter ini mudah di-unit-test).
 */
export interface TenantPublicServiceShape {
  findById(id: string): Promise<{ id: string; isActive: boolean } | null>;
}

/** Token DI untuk service publik modul Tenant. Ganti sesuai token asli saat modul Tenant di-import. */
export const TENANT_PUBLIC_SERVICE = Symbol('TENANT_PUBLIC_SERVICE');

@Injectable()
export class TenantAdapter implements ITenantAdapter {
  constructor(
    @Optional()
    @Inject(TENANT_PUBLIC_SERVICE)
    private readonly tenantPublicService?: TenantPublicServiceShape,
  ) {}

  async isActiveTenant(tenantId: string): Promise<boolean> {
    // Fail-open dengan warning jika modul Tenant belum di-wire (mis. saat
    // development modul User secara terisolasi). Di production, modul
    // Tenant WAJIB ter-import di AppModule agar validasi ini efektif.
    if (!this.tenantPublicService) {
      console.warn(
        '[TenantAdapter] TENANT_PUBLIC_SERVICE belum ter-provide — validasi tenant dilewati.',
      );
      return true;
    }

    const tenant = await this.tenantPublicService.findById(tenantId);
    return tenant !== null && tenant.isActive;
  }
}

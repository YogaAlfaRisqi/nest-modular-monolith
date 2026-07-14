/**
 * ITenantAdapter — interface LOKAL milik modul User untuk mengambil apa
 * yang User butuhkan dari modul Tenant. User module hanya kenal interface
 * ini, tidak pernah import apapun dari `modules/tenant/*` secara langsung.
 */
export interface ITenantAdapter {
  /** true jika tenant ada dan aktif */
  isActiveTenant(tenantId: string): Promise<boolean>;
}

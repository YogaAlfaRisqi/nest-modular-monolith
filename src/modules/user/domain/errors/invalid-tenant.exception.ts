/**
 * Dilempar ketika `tenantId` yang diberikan tidak valid/tidak ditemukan
 * di modul Tenant. Tetap didefinisikan di domain User karena ini adalah
 * invariant milik User ("User tidak boleh dibuat untuk tenant yang tidak
 * ada"), meskipun sumber kebenarannya ada di modul lain.
 */
export class InvalidTenantException extends Error {
  readonly code = 'INVALID_TENANT';

  constructor(tenantId: string) {
    super(`Tenant dengan id "${tenantId}" tidak ditemukan atau tidak aktif`);
    this.name = 'InvalidTenantException';
  }
}

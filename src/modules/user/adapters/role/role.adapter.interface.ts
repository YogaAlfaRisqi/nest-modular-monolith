/**
 * IRoleAdapter — interface LOKAL milik modul User untuk berkomunikasi
 * dengan modul Role saat AssignRole. Tabel `user_roles` dimiliki modul
 * Role (lihat schema.prisma), sehingga User module tidak pernah menulis
 * langsung ke tabel itu — selalu lewat adapter ini.
 */
export interface IRoleAdapter {
  /** true jika roleId ada (dan aktif) di modul Role */
  roleExists(tenantId: string, roleId: string): Promise<boolean>;

  /** Delegasikan penulisan baris `user_roles` ke modul Role (idempotent) */
  assignRoleToUser(input: {
    tenantId: string;
    userId: string;
    roleId: string;
    assignedBy?: string;
  }): Promise<void>;
}

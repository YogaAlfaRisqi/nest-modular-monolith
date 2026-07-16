export type AdapterUser = {
  id: string;
  tenantId: string;
  email: string;
  status: string;
};

/**
 * IUserAdapter — interface LOKAL milik modul Auth untuk berkomunikasi
 * dengan modul User. Auth module tidak pernah import use-case/repository
 * internal modul User secara langsung.
 */
export interface IUserAdapter {
  /** Delegasikan pembuatan user ke modul User (Register memakai ini). */
  createUser(input: {
    tenantId: string;
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
  }): Promise<AdapterUser>;

  /** Verifikasi kredensial login. Password TIDAK pernah keluar dari modul User. */
  verifyPassword(
    tenantId: string,
    email: string,
    plainPassword: string,
  ): Promise<AdapterUser | null>;

  findById(tenantId: string, id: string): Promise<AdapterUser | null>;
}

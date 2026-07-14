export const USER_PUBLIC_SERVICE = Symbol('USER_PUBLIC_SERVICE');

export type PublicUser = {
  id: string;
  tenantId: string;
  email: string;
  displayName: string | null;
  status: string;
};

/**
 * IUserPublicService — satu-satunya pintu bagi modul lain (Auth, Role, dll)
 * untuk mengakses data User. Modul lain wajib lewat sini via Adapter
 * lokal mereka sendiri, tidak boleh import use-case/repository internal
 * modul User secara langsung.
 */
export interface IUserPublicService {
  findById(tenantId: string, id: string): Promise<PublicUser | null>;
  findByEmail(tenantId: string, email: string): Promise<PublicUser | null>;
  existsByEmail(tenantId: string, email: string): Promise<boolean>;
  /** Dipakai modul Auth untuk verifikasi login (password TIDAK diekspos ke pemanggil). */
  verifyPassword(
    tenantId: string,
    email: string,
    plainPassword: string,
  ): Promise<PublicUser | null>;
}

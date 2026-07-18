export const USER_PUBLIC_SERVICE = Symbol('USER_PUBLIC_SERVICE');

export type PublicUser = {
  id: string;
  tenantId: string;
  email: string;
  displayName: string | null;
  status: string;
};

export interface IUserPublicService {
  findById(tenantId: string, id: string): Promise<PublicUser | null>;
  findByEmail(tenantId: string, email: string): Promise<PublicUser | null>;
  existsByEmail(tenantId: string, email: string): Promise<boolean>;
  verifyPassword(
    tenantId: string,
    email: string,
    plainPassword: string,
  ): Promise<PublicUser | null>;

  /** Dipakai modul Auth saat Register untuk membuat user baru. */
  create(input: {
    tenantId: string;
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
  }): Promise<PublicUser>;
}

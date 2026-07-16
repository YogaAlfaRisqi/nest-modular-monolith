export const PASSWORD_HASHER = Symbol('PASSWORD_HASHER');

/**
 * IPasswordHasher — port abstrak untuk hashing/verifikasi password.
 * Use-case (application layer) bergantung pada interface ini, BUKAN pada
 * `bcrypt` secara langsung, supaya:
 *   1. Bisa diganti algoritma (bcrypt -> argon2) tanpa sentuh use-case.
 *   2. Unit test use-case bisa mock tanpa harus benar-benar hashing (cepat).
 * Implementasi konkret ada di `infrastructure/strategies/bcrypt-password.strategy.ts`.
 */
export interface IPasswordHasher {
  hash(plain: string): Promise<string>;
  compare(plain: string, hash: string): Promise<boolean>;
}

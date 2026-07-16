export const TOKEN_HASHER = Symbol('TOKEN_HASHER');

/**
 * ITokenHasher — port abstrak untuk hash refresh token sebelum disimpan
 * ke DB (kolom `tokenHash`). Berbeda dari `IPasswordHasher` milik modul
 * User (bcrypt, punya salt, lambat by design): refresh token sudah berupa
 * random string ber-entropi tinggi, jadi cukup hash cepat & deterministik
 * (SHA-256) supaya bisa di-lookup langsung lewat index unique, tanpa perlu
 * iterasi bcrypt yang mahal untuk setiap request refresh.
 */
export interface ITokenHasher {
  hash(plain: string): string;
}

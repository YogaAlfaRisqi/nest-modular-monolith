/**
 * Sengaja pesan generik (tidak bilang "email tidak ada" vs "password salah")
 * — mencegah user enumeration lewat pesan error yang berbeda.
 */
export class InvalidCredentialsException extends Error {
  readonly code = 'INVALID_CREDENTIALS';

  constructor() {
    super('Email atau password salah');
    this.name = 'InvalidCredentialsException';
  }
}

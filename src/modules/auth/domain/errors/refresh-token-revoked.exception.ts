/**
 * Dilempar saat refresh token yang sudah di-revoke dipakai lagi.
 * Kasus ini pantas dicurigai sebagai token theft — reuse token yang sudah
 * di-revoke adalah indikasi klasik replay attack (lihat catatan di
 * RefreshTokenUseCase: seluruh sesi user boleh langsung di-revoke semua
 * saat ini terjadi).
 */
export class RefreshTokenRevokedException extends Error {
  readonly code = 'REFRESH_TOKEN_REVOKED';

  constructor() {
    super('Refresh token sudah tidak berlaku');
    this.name = 'RefreshTokenRevokedException';
  }
}

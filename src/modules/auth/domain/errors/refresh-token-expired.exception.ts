export class RefreshTokenExpiredException extends Error {
  readonly code = 'REFRESH_TOKEN_EXPIRED';

  constructor() {
    super('Refresh token sudah kedaluwarsa, silakan login ulang');
    this.name = 'RefreshTokenExpiredException';
  }
}

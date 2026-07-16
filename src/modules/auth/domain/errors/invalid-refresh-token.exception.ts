export class InvalidRefreshTokenException extends Error {
  readonly code = 'INVALID_REFRESH_TOKEN';

  constructor() {
    super('Refresh token tidak valid');
    this.name = 'InvalidRefreshTokenException';
  }
}

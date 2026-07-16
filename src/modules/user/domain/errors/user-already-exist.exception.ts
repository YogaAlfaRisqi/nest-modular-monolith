export class UserAlreadyExistsException extends Error {
  readonly code = 'USER_ALREADY_EXISTS';

  constructor(email: string) {
    super(`User dengan email "${email}" sudah terdaftar`);
    this.name = 'UserAlreadyExistsException';
  }
}

export class UserNotFoundException extends Error {
  readonly code = 'USER_NOT_FOUND';

  constructor(id: string) {
    super(`User dengan id "${id}" tidak ditemukan`);
    this.name = 'UserNotFoundException';
  }
}

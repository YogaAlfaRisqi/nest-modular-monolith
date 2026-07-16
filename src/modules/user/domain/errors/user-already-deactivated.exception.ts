export class UserAlreadyDeactivatedException extends Error {
  readonly code = 'USER_ALREADY_DEACTIVATED';

  constructor(id: string) {
    super(`User dengan id "${id}" sudah dalam status nonaktif`);
    this.name = 'UserAlreadyDeactivatedException';
  }
}

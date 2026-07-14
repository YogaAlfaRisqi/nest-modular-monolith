export class InvalidRoleException extends Error {
  readonly code = 'INVALID_ROLE';

  constructor(roleId: string) {
    super(`Role dengan id "${roleId}" tidak ditemukan`);
    this.name = 'InvalidRoleException';
  }
}

import { UserStatus } from '../../domain/entities/user.entity.js';

/** UserResponseDto — bentuk data User untuk client. `password` tidak pernah ikut. */
export class UserResponseDto {
  id!: string;
  tenantId!: string;
  email!: string;
  firstName!: string | null;
  lastName!: string | null;
  displayName!: string | null;
  avatarUrl!: string | null;
  status!: UserStatus;
  emailVerifiedAt!: Date | null;
  lastLoginAt!: Date | null;
  version!: number;
  createdAt!: Date;
  updatedAt!: Date;
}

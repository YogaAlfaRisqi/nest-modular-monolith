/**
 * UserStatus — didefinisikan ulang di domain (bukan import dari
 * `generated/prisma`) supaya domain tidak bergantung pada artifact ORM.
 * Value HARUS sama persis dengan `enum UserStatus` di schema.prisma.
 * Ada test kecil (lihat user.entity.spec.ts di use-cases) yang memastikan
 * kedua sisi tidak drift.
 */
export enum UserStatus {
  PENDING = 'PENDING',
  ACTIVE = 'ACTIVE',
  LOCKED = 'LOCKED',
  SUSPENDED = 'SUSPENDED',
  DELETED = 'DELETED',
}

export type UserProps = {
  id: string;
  tenantId: string;
  email: string;
  password: string; // hash, bukan plain text
  firstName: string | null;
  lastName: string | null;
  displayName: string | null;
  avatarUrl: string | null;
  status: UserStatus;
  emailVerifiedAt: Date | null;
  lastLoginAt: Date | null;
  version: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;
  deletedBy: string | null;
};

export type CreateUserProps = {
  id: string; // digenerate di use-case (uuid v7), bukan di sini
  tenantId: string;
  email: string;
  passwordHash: string;
  firstName?: string;
  lastName?: string;
  displayName?: string;
  avatarUrl?: string;
  createdBy?: string;
};

export type UpdateUserProps = {
  firstName?: string;
  lastName?: string;
  displayName?: string;
  avatarUrl?: string;
  email?: string;
  updatedBy?: string;
};

/**
 * UserEntity — domain entity murni. Tidak ada dependency ke Prisma/TypeORM/
 * HTTP. Roles TIDAK disimpan di sini (lihat catatan di AssignRoleUseCase) —
 * kepemilikan tabel `user_roles` ada di modul Role, User hanya menyediakan
 * `id` sebagai referensi lewat adapter.
 */
export class UserEntity {
  private props: UserProps;

  private constructor(props: UserProps) {
    this.props = props;
  }

  static create(input: CreateUserProps): UserEntity {
    const now = new Date();
    return new UserEntity({
      id: input.id,
      tenantId: input.tenantId,
      email: input.email.toLowerCase().trim(),
      password: input.passwordHash,
      firstName: input.firstName ?? null,
      lastName: input.lastName ?? null,
      displayName: input.displayName ?? input.firstName ?? null,
      avatarUrl: input.avatarUrl ?? null,
      status: UserStatus.PENDING,
      emailVerifiedAt: null,
      lastLoginAt: null,
      version: 1,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
      createdBy: input.createdBy ?? null,
      updatedBy: null,
      deletedBy: null,
    });
  }

  static fromPersistence(props: UserProps): UserEntity {
    return new UserEntity(props);
  }

  // ---- Domain behaviour ----

  updateProfile(input: UpdateUserProps): void {
    this.ensureNotDeleted();

    if (input.email !== undefined)
      this.props.email = input.email.toLowerCase().trim();
    if (input.firstName !== undefined) this.props.firstName = input.firstName;
    if (input.lastName !== undefined) this.props.lastName = input.lastName;
    if (input.displayName !== undefined)
      this.props.displayName = input.displayName;
    if (input.avatarUrl !== undefined) this.props.avatarUrl = input.avatarUrl;
    if (input.updatedBy !== undefined) this.props.updatedBy = input.updatedBy;

    this.props.version += 1;
    this.props.updatedAt = new Date();
  }

  /** Menonaktifkan user. Idempotency dijaga di sini (lempar jika sudah nonaktif). */
  deactivate(deactivatedBy?: string): void {
    this.ensureNotDeleted();

    if (
      this.props.status === UserStatus.SUSPENDED ||
      this.props.status === UserStatus.LOCKED
    ) {
      throw new Error('User sudah dalam status nonaktif');
    }

    this.props.status = UserStatus.SUSPENDED;
    this.props.updatedBy = deactivatedBy ?? this.props.updatedBy;
    this.props.version += 1;
    this.props.updatedAt = new Date();
  }

  /** Dipanggil AssignRoleUseCase sebelum delegasi ke modul Role, untuk menjaga invariant. */
  ensureActive(): void {
    this.ensureNotDeleted();
    if (
      this.props.status !== UserStatus.ACTIVE &&
      this.props.status !== UserStatus.PENDING
    ) {
      throw new Error('User tidak aktif, tidak bisa diberikan role');
    }
  }

  private ensureNotDeleted(): void {
    if (
      this.props.deletedAt !== null ||
      this.props.status === UserStatus.DELETED
    ) {
      throw new Error('Tidak dapat mengubah user yang sudah dihapus');
    }
  }

  // ---- Getters ----

  get id() {
    return this.props.id;
  }
  get tenantId() {
    return this.props.tenantId;
  }
  get email() {
    return this.props.email;
  }
  get password() {
    return this.props.password;
  }
  get firstName() {
    return this.props.firstName;
  }
  get lastName() {
    return this.props.lastName;
  }
  get displayName() {
    return this.props.displayName;
  }
  get avatarUrl() {
    return this.props.avatarUrl;
  }
  get status() {
    return this.props.status;
  }
  get emailVerifiedAt() {
    return this.props.emailVerifiedAt;
  }
  get lastLoginAt() {
    return this.props.lastLoginAt;
  }
  get version() {
    return this.props.version;
  }
  get createdAt() {
    return this.props.createdAt;
  }
  get updatedAt() {
    return this.props.updatedAt;
  }
  get deletedAt() {
    return this.props.deletedAt;
  }
  get createdBy() {
    return this.props.createdBy;
  }
  get updatedBy() {
    return this.props.updatedBy;
  }
  get deletedBy() {
    return this.props.deletedBy;
  }

  toPersistence(): UserProps {
    return { ...this.props };
  }
}

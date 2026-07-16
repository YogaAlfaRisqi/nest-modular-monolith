export type RefreshTokenProps = {
  id: string;
  userId: string;
  tokenHash: string;
  deviceId: string | null;
  deviceName: string | null;
  browser: string | null;
  platform: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  expiresAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
};

export type CreateRefreshTokenProps = {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  deviceId?: string;
  deviceName?: string;
  browser?: string;
  platform?: string;
  ipAddress?: string;
  userAgent?: string;
};

/**
 * RefreshTokenEntity — domain entity murni, tidak tahu apapun soal Prisma/JWT.
 * Menjaga invariant: token yang sudah expired/revoked tidak boleh dipakai lagi.
 */
export class RefreshTokenEntity {
  private props: RefreshTokenProps;

  private constructor(props: RefreshTokenProps) {
    this.props = props;
  }

  static create(input: CreateRefreshTokenProps): RefreshTokenEntity {
    return new RefreshTokenEntity({
      id: input.id,
      userId: input.userId,
      tokenHash: input.tokenHash,
      deviceId: input.deviceId ?? null,
      deviceName: input.deviceName ?? null,
      browser: input.browser ?? null,
      platform: input.platform ?? null,
      ipAddress: input.ipAddress ?? null,
      userAgent: input.userAgent ?? null,
      expiresAt: input.expiresAt,
      revokedAt: null,
      createdAt: new Date(),
    });
  }

  static fromPersistence(props: RefreshTokenProps): RefreshTokenEntity {
    return new RefreshTokenEntity(props);
  }

  revoke(): void {
    if (this.props.revokedAt !== null) return; // idempotent
    this.props.revokedAt = new Date();
  }

  isExpired(): boolean {
    return this.props.expiresAt.getTime() <= Date.now();
  }

  isRevoked(): boolean {
    return this.props.revokedAt !== null;
  }

  isValid(): boolean {
    return !this.isExpired() && !this.isRevoked();
  }

  get id() {
    return this.props.id;
  }
  get userId() {
    return this.props.userId;
  }
  get tokenHash() {
    return this.props.tokenHash;
  }
  get expiresAt() {
    return this.props.expiresAt;
  }
  get revokedAt() {
    return this.props.revokedAt;
  }
  get createdAt() {
    return this.props.createdAt;
  }

  toPersistence(): RefreshTokenProps {
    return { ...this.props };
  }
}

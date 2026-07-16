import type { RefreshToken as PrismaRefreshToken } from '../../../../generated/prisma/client.js';
import { RefreshTokenEntity } from '../../domain/entities/refresh-token.entity.js';

export class RefreshTokenMapper {
  static toDomain(raw: PrismaRefreshToken): RefreshTokenEntity {
    return RefreshTokenEntity.fromPersistence({
      id: raw.id,
      userId: raw.userId,
      tokenHash: raw.tokenHash,
      deviceId: raw.deviceId,
      deviceName: raw.deviceName,
      browser: raw.browser,
      platform: raw.platform,
      ipAddress: raw.ipAddress,
      userAgent: raw.userAgent,
      expiresAt: raw.expiresAt,
      revokedAt: raw.revokedAt,
      createdAt: raw.createdAt,
    });
  }

  static toPersistence(entity: RefreshTokenEntity) {
    const props = entity.toPersistence();
    return {
      id: props.id,
      userId: props.userId,
      tokenHash: props.tokenHash,
      deviceId: props.deviceId,
      deviceName: props.deviceName,
      browser: props.browser,
      platform: props.platform,
      ipAddress: props.ipAddress,
      userAgent: props.userAgent,
      expiresAt: props.expiresAt,
      revokedAt: props.revokedAt,
      createdAt: props.createdAt,
    };
  }
}

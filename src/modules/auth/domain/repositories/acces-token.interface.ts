export const ACCESS_TOKEN_SERVICE = Symbol('ACCESS_TOKEN_SERVICE');

export type AccessTokenPayload = {
  sub: string; // userId
  tenantId: string;
  email: string;
};

/**
 * IAccessTokenService — port abstrak untuk sign & verify access token.
 * Use-case bergantung pada interface ini, BUKAN pada `@nestjs/jwt` /
 * `jsonwebtoken` secara langsung. Implementasi konkret ada di
 * `infrastructure/strategies/jwt-access-token.strategy.ts`.
 */
export interface IAccessTokenService {
  sign(payload: AccessTokenPayload): Promise<string>;
  verify(token: string): Promise<AccessTokenPayload>;
}

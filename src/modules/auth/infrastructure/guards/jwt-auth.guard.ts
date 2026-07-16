import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * JwtAuthGuard — pakai `@UseGuards(JwtAuthGuard)` di controller modul mana
 * pun yang butuh proteksi login. `req.user` sesudahnya berisi
 * `{ userId, tenantId, email }` (lihat return `JwtStrategy.validate()`).
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}

import { Injectable } from '@nestjs/common';
import { createHash } from 'crypto';
import type { ITokenHasher } from '../../domain/repositories/token-hasher.interface.js';

/**
 * Sha256TokenHasherStrategy — hash cepat & deterministik untuk refresh
 * token (BUKAN untuk password — password tetap wajib bcrypt via modul User).
 * Deterministik supaya bisa di-lookup langsung lewat `@unique` index di
 * kolom `tokenHash`, tanpa perlu iterasi bandingkan satu-satu seperti bcrypt.
 */
@Injectable()
export class Sha256TokenHasherStrategy implements ITokenHasher {
  hash(plain: string): string {
    return createHash('sha256').update(plain).digest('hex');
  }
}

import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { IPasswordHasher } from '../../domain/repositories/password-hasher.interface.js';

const SALT_ROUNDS = 10;

@Injectable()
export class BcryptPasswordStrategy implements IPasswordHasher {
  async hash(plain: string): Promise<string> {
    return await bcrypt.hash(plain, SALT_ROUNDS);
  }

  async compare(plain: string, hash: string): Promise<boolean> {
    return await bcrypt.compare(plain, hash);
  }
}

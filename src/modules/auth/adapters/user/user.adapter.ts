import { Inject, Injectable, Optional } from '@nestjs/common';
import type { IUserAdapter, AdapterUser } from './user.adapter.interface.js';
import { USER_PUBLIC_SERVICE } from '../../../user/public/user-public.service.interface.js';

/**
 * Bentuk yang dibutuhkan dari `IUserPublicService` milik modul User.
 * Type ini didefinisikan ulang secara independen (decoupling compile-time),
 * TAPI token DI-nya (USER_PUBLIC_SERVICE) WAJIB diimpor dari modul User —
 * bukan dibuat Symbol baru di sini — supaya provider yang di-register
 * UserModule dan yang di-inject di sini merujuk ke instance Symbol yang sama.
 */
export interface UserPublicServiceShape {
  create(input: {
    tenantId: string;
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
  }): Promise<AdapterUser>;
  verifyPassword(
    tenantId: string,
    email: string,
    plainPassword: string,
  ): Promise<AdapterUser | null>;
  findById(tenantId: string, id: string): Promise<AdapterUser | null>;
}

@Injectable()
export class UserAdapter implements IUserAdapter {
  constructor(
    @Optional()
    @Inject(USER_PUBLIC_SERVICE)
    private readonly userPublicService?: UserPublicServiceShape,
  ) {}

  async createUser(input: {
    tenantId: string;
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
  }): Promise<AdapterUser> {
    this.ensureWired();
    return this.userPublicService!.create(input);
  }

  async verifyPassword(
    tenantId: string,
    email: string,
    plainPassword: string,
  ): Promise<AdapterUser | null> {
    this.ensureWired();
    return this.userPublicService!.verifyPassword(
      tenantId,
      email,
      plainPassword,
    );
  }

  async findById(tenantId: string, id: string): Promise<AdapterUser | null> {
    this.ensureWired();
    return this.userPublicService!.findById(tenantId, id);
  }

  private ensureWired(): void {
    if (!this.userPublicService) {
      throw new Error(
        '[UserAdapter] USER_PUBLIC_SERVICE belum ter-provide — pastikan UserModule di-import di AppModule.',
      );
    }
  }
}

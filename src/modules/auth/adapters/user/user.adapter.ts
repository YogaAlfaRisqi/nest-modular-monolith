import { Inject, Injectable, Optional } from '@nestjs/common';
import type { IUserAdapter, AdapterUser } from './user.adapter.interface.js';

/**
 * Bentuk yang dibutuhkan dari `IUserPublicService` milik modul User.
 * Didefinisikan ulang di sini (independen dari modul User) — lihat pola
 * yang sama di `TenantAdapter`/`RoleAdapter` pada modul User.
 *
 * PENTING: `create()` di sini BELUM ada di `IUserPublicService` versi awal
 * modul User (yang cuma punya findById/findByEmail/existsByEmail/
 * verifyPassword). Tambahkan method ini ke `user-public.service.interface.ts`
 * dan `user-public.service.ts` di modul User — cukup delegasikan ke
 * `CreateUserUseCase` yang sudah ada di sana. Lihat README.md modul ini
 * untuk potongan kode lengkapnya.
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

export const USER_PUBLIC_SERVICE = Symbol('USER_PUBLIC_SERVICE');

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

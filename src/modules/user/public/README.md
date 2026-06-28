# 🔓 User — Public Service

Layer `public/` adalah **satu-satunya pintu masuk resmi** bagi modul lain untuk mengakses fungsionalitas modul User. Ia bertindak sebagai facade yang menyembunyikan kompleksitas internal modul.

---

## 📁 File

```
public/
├── user-public.service.interface.ts    # Kontrak yang dijanjikan ke modul lain
├── user-public.service.ts              # Implementasi facade
└── README.md
```

---

## 📄 user-public.service.interface.ts

Mendefinisikan tipe data dan kontrak yang dipublikasikan ke modul lain. Modul lain bergantung pada interface ini, bukan implementasinya.

```typescript
export type UserPublicData = {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  passwordHash: string;     // diperlukan oleh Auth module untuk validasi
  roles: string[];          // list role IDs
};

export const USER_PUBLIC_SERVICE = Symbol('IUserPublicService');

export interface IUserPublicService {
  /** Ambil data user berdasarkan ID — digunakan oleh Auth, Task, dll */
  findById(id: string): Promise<UserPublicData | null>;

  /** Ambil data user berdasarkan email — digunakan oleh Auth saat login */
  findByEmail(email: string): Promise<UserPublicData | null>;

  /** Cek apakah user aktif — digunakan untuk validasi sebelum operasi */
  isActive(userId: string): Promise<boolean>;
}
```

---

## 📄 user-public.service.ts

Implementasi yang mendelegasikan ke use-case internal. Mengkonversi `UserEntity` ke `UserPublicData` sebelum dikembalikan.

```typescript
import { Injectable } from '@nestjs/common';
import { GetUserUseCase } from '../use-cases/get-user/get-user.use-case';
import { IUserPublicService, UserPublicData } from './user-public.service.interface';

@Injectable()
export class UserPublicService implements IUserPublicService {
  constructor(
    private readonly getUserUseCase: GetUserUseCase,
    private readonly userRepository: IUserRepository,   // untuk findByEmail
  ) {}

  async findById(id: string): Promise<UserPublicData | null> {
    try {
      const user = await this.getUserUseCase.execute({ id });
      return this.toPublicData(user);
    } catch {
      return null;   // Kembalikan null, bukan melempar error ke modul lain
    }
  }

  async findByEmail(email: string): Promise<UserPublicData | null> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) return null;
    return this.toPublicData(user);
  }

  async isActive(userId: string): Promise<boolean> {
    const user = await this.userRepository.findById(userId);
    return user?.isActive ?? false;
  }

  private toPublicData(user: UserEntity): UserPublicData {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      isActive: user.isActive,
      passwordHash: user.getPasswordHash(),
      roles: user.roles,
    };
  }
}
```

---

## Cara Modul Lain Menggunakan Public Service

```typescript
// auth/adapters/user/user.adapter.interface.ts
export interface IUserAdapter {
  findByEmail(email: string): Promise<AuthUserData | null>;
}

// auth/adapters/user/user.adapter.ts
import { IUserPublicService } from '@modules/user';

@Injectable()
export class UserAdapter implements IUserAdapter {
  constructor(private readonly userPublicService: IUserPublicService) {}

  async findByEmail(email: string): Promise<AuthUserData | null> {
    const user = await this.userPublicService.findByEmail(email);
    if (!user) return null;
    return {
      id: user.id,
      email: user.email,
      passwordHash: user.passwordHash,
      isActive: user.isActive,
    };
  }
}
```

---

## Aturan Public Service

```
✅ Mengembalikan tipe data yang sederhana (plain object, bukan entity)
✅ Menangani error internal — tidak meneruskan domain exception ke luar
✅ Menyediakan hanya data yang diperlukan modul lain (prinsip least privilege)

❌ Tidak mengekspos UserEntity langsung ke modul lain
❌ Tidak mengekspos use-case atau repository internal
❌ Tidak mengubah state — hanya operasi baca (write tetap via use-case internal)
```
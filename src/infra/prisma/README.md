# 🗄️ Shared — Prisma

Menyediakan **singleton PrismaService** yang di-inject ke seluruh repository di semua modul. Dengan satu instance terpusat, koneksi database dikelola secara efisien dan konsisten.

---

## 📁 File

```
prisma/
├── prisma.service.ts    # PrismaClient wrapper sebagai NestJS injectable service
└── README.md
```

---

## 📄 prisma.service.ts

`PrismaService` meng-extend `PrismaClient` dan mengimplementasikan lifecycle hook NestJS (`OnModuleInit`, `OnModuleDestroy`) untuk mengelola koneksi database.

```typescript
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient
  implements OnModuleInit, OnModuleDestroy {

  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
```

**Lifecycle:**

```
App Bootstrap
     │
     ▼
onModuleInit() → this.$connect()   ← koneksi dibuka saat startup
     │
     ▼
  [Running]
     │
     ▼
onModuleDestroy() → this.$disconnect()  ← koneksi ditutup saat shutdown
```

---

## 🔧 Cara Mendaftarkan

`PrismaService` didaftarkan di `SharedModule` sebagai provider global:

```typescript
// shared/shared.module.ts
import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class SharedModule {}
```

Dengan decorator `@Global()`, `PrismaService` tersedia di seluruh modul tanpa perlu diimpor ulang.

---

## 💉 Cara Menggunakan di Repository

```typescript
// modules/user/infrastructure/repositories/prisma-user.repository.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@shared/prisma/prisma.service';
import { IUserRepository } from '../../domain/repositories/user.repository.interface';
import { UserEntity } from '../../domain/entities/user.entity';

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<UserEntity | null> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) return null;
    return UserMapper.toDomain(user);
  }

  async save(user: UserEntity): Promise<void> {
    await this.prisma.user.upsert({
      where: { id: user.id },
      update: UserMapper.toPrisma(user),
      create: UserMapper.toPrisma(user),
    });
  }
}
```

---

## ⚙️ Konfigurasi Prisma Schema

Prisma schema (`prisma/schema.prisma`) mendefinisikan model database. Setelah mengubah schema:

```bash
# Buat migrasi baru
npx prisma migrate dev --name <nama-migrasi>

# Generate ulang Prisma client
npx prisma generate

# Lihat data di Prisma Studio
npx prisma studio
```
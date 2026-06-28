# 🗃️ User — Prisma Repository

## 📄 prisma-user.repository.ts

`PrismaUserRepository` adalah implementasi konkret dari `IUserRepository` menggunakan Prisma ORM. Ini adalah satu-satunya tempat di modul user yang boleh berinteraksi langsung dengan database.

---

## Implementasi

```typescript
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@shared/prisma/prisma.service';
import { IUserRepository } from '../../domain/repositories/user.repository.interface';
import { UserEntity } from '../../domain/entities/user.entity';
import { UserMapper } from '../mappers/user.mapper';

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(user: UserEntity): Promise<void> {
    const data = UserMapper.toPrisma(user);
    await this.prisma.user.upsert({
      where: { id: user.id },
      update: data,
      create: data,
    });
  }

  async findById(id: string): Promise<UserEntity | null> {
    const record = await this.prisma.user.findUnique({
      where: { id },
      include: {
        userRoles: { include: { role: true } },
      },
    });
    if (!record) return null;
    return UserMapper.toDomain(record);
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const record = await this.prisma.user.findUnique({
      where: { email },
      include: {
        userRoles: { include: { role: true } },
      },
    });
    if (!record) return null;
    return UserMapper.toDomain(record);
  }

  async existsByEmail(email: string): Promise<boolean> {
    const count = await this.prisma.user.count({ where: { email } });
    return count > 0;
  }

  async findAll(options?: { skip?: number; take?: number }): Promise<UserEntity[]> {
    const records = await this.prisma.user.findMany({
      skip: options?.skip,
      take: options?.take ?? 20,
      include: { userRoles: { include: { role: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return records.map(UserMapper.toDomain);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.user.delete({ where: { id } });
  }
}
```

---

## Prisma Schema (Referensi)

```prisma
model User {
  id           String     @id @default(uuid())
  name         String
  email        String     @unique
  passwordHash String
  isActive     Boolean    @default(true)
  createdAt    DateTime   @default(now())
  updatedAt    DateTime   @updatedAt

  userRoles    UserRole[]
  sessions     Session[]
}

model UserRole {
  userId String
  roleId String

  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  role   Role   @relation(fields: [roleId], references: [id])

  @@id([userId, roleId])
}
```

---

## Pola `save()` — Upsert

Repository menggunakan `upsert` untuk operasi `save()`. Ini menyederhanakan use-case — tidak perlu membedakan antara "create" dan "update":

```
UserEntity.create()  →  save()  →  prisma.upsert (create karena ID baru)
UserEntity.reconstitute() + entity.update() → save() → prisma.upsert (update)
```

---

## Tanggung Jawab Repository

```
✅ Translasi antara Prisma model (DB record) dan Domain entity
✅ Query database menggunakan PrismaService
✅ Menangani relasi DB (include, join)
✅ Implementasi pagination dan filtering di level DB

❌ Tidak mengandung logika bisnis
❌ Tidak melempar domain error (hanya mengembalikan null jika tidak ditemukan)
❌ Tidak tahu tentang HTTP atau use-case
```
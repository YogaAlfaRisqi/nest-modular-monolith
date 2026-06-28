# 🔄 User — Mapper

## 📄 user.mapper.ts

`UserMapper` bertugas mengkonversi data antara tiga representasi berbeda: **Prisma model** (record DB), **Domain entity** (`UserEntity`), dan **Response DTO** (data yang dikirim ke client). Ini memastikan bahwa setiap layer hanya menerima format data yang sesuai dengan kebutuhannya.

---

## Tiga Arah Konversi

```
 ┌─────────────────┐
 │  Prisma Record  │  ← format dari database
 │  (DB model)     │
 └────────┬────────┘
          │ toDomain()
          ▼
 ┌─────────────────┐
 │  UserEntity     │  ← format domain (digunakan use-case)
 │  (domain)       │
 └────────┬────────┘
          │ toPrisma()         │ toResponse()
          ▼                    ▼
 ┌─────────────────┐  ┌──────────────────┐
 │  Prisma Input   │  │  UserResponse    │  ← format HTTP response
 │  (untuk save)   │  │  (ke client)     │
 └─────────────────┘  └──────────────────┘
```

---

## Implementasi

```typescript
import { User as PrismaUser, UserRole, Role } from '@prisma/client';
import { UserEntity } from '../../domain/entities/user.entity';

type PrismaUserWithRoles = PrismaUser & {
  userRoles: (UserRole & { role: Role })[];
};

export type UserResponse = {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  roles: { id: string; name: string }[];
  createdAt: string;
  updatedAt: string;
  // passwordHash TIDAK disertakan — keamanan
};

export class UserMapper {
  /** Prisma record → Domain entity */
  static toDomain(record: PrismaUserWithRoles): UserEntity {
    return UserEntity.reconstitute({
      id: record.id,
      name: record.name,
      email: record.email,
      passwordHash: record.passwordHash,
      isActive: record.isActive,
      roles: record.userRoles.map((ur) => ur.roleId),
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }

  /** Domain entity → Prisma create/update input */
  static toPrisma(user: UserEntity): Omit<PrismaUser, 'createdAt'> & { updatedAt: Date } {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      passwordHash: user.getPasswordHash(),
      isActive: user.isActive,
      updatedAt: user.updatedAt,
    };
  }

  /** Domain entity → HTTP Response (tanpa data sensitif) */
  static toResponse(user: UserEntity): UserResponse {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      isActive: user.isActive,
      roles: user.roles.map((roleId) => ({ id: roleId, name: '' })),
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
      // passwordHash TIDAK disertakan
    };
  }
}
```

---

## Aturan Penting Mapper

```
✅ Mapper HARUS menyembunyikan data sensitif di toResponse() (passwordHash, dll)
✅ Mapper menangani konversi tipe (Date → ISO string, dll)
✅ Mapper adalah pure function — tidak ada side effect, tidak ada async

❌ Mapper TIDAK boleh mengandung logika bisnis
❌ Mapper TIDAK boleh memanggil database atau service apapun
❌ Mapper TIDAK boleh melempar domain error
```

---

## Mengapa Mapper Dipisah?

Tanpa mapper, ada risiko:
- `passwordHash` bocor ke HTTP response
- Perubahan schema DB langsung mempengaruhi domain entity
- Domain entity dipenuhi anotasi framework (Prisma, TypeORM, dll)

Dengan mapper, setiap layer bisa berevolusi secara independen.
# 📦 Role — Repository Interface

## 📄 role.repository.interface.ts

`IRoleRepository` mendefinisikan kontrak abstrak untuk persistensi data role dan permission. Modul role tidak tahu apakah data disimpan di PostgreSQL, MongoDB, atau in-memory.

---

## Interface

```typescript
export const ROLE_REPOSITORY = Symbol('IRoleRepository');

export interface IRoleRepository {
  /** Simpan role baru atau update yang sudah ada */
  save(role: RoleEntity): Promise<void>;

  /** Cari role berdasarkan ID */
  findById(id: string): Promise<RoleEntity | null>;

  /** Cari role berdasarkan nama (unik) */
  findByName(name: string): Promise<RoleEntity | null>;

  /** Ambil semua role yang dimiliki seorang user */
  findByUserId(userId: string): Promise<RoleEntity[]>;

  /** Ambil semua role yang ada */
  findAll(): Promise<RoleEntity[]>;

  /** Cek apakah nama role sudah digunakan */
  existsByName(name: string): Promise<boolean>;

  /** Hapus role berdasarkan ID */
  delete(id: string): Promise<void>;
}
```

---

## Dependency Injection

```typescript
// role.module.ts
{ provide: ROLE_REPOSITORY, useClass: PrismaRoleRepository }

// Di use-case
@Injectable()
export class GetRoleUseCase {
  constructor(
    @Inject(ROLE_REPOSITORY)
    private readonly roleRepository: IRoleRepository,
  ) {}
}
```

---

## Method `findByUserId`

Method ini adalah kunci untuk use-case `GetRolesByUser` dan `ValidatePermission`. Implementasi Prisma-nya melakukan JOIN ke tabel `UserRole`:

```typescript
// Implementasi di PrismaRoleRepository
async findByUserId(userId: string): Promise<RoleEntity[]> {
  const userRoles = await this.prisma.userRole.findMany({
    where: { userId },
    include: {
      role: {
        include: { permissions: true },
      },
    },
  });
  return userRoles.map((ur) => RoleMapper.toDomain(ur.role));
}
```
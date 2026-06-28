# 🧬 Role — Domain Entity

## 📄 role.entity.ts

`RoleEntity` merepresentasikan sebuah peran dalam sistem RBAC. Setiap role memiliki nama unik dan kumpulan permissions (izin) yang mendefinisikan apa yang boleh dilakukan oleh pemegangnya.

---

## Struktur Entity

```typescript
export class RoleEntity {
  private constructor(
    public readonly id: string,
    public name: string,
    public description: string,
    public permissions: PermissionEntity[],
    public readonly createdAt: Date,
    public updatedAt: Date,
  ) {}

  // ─── Factory Methods ───────────────────────────────────

  /** Membuat role baru */
  static create(props: {
    name: string;
    description: string;
    permissions?: PermissionEntity[];
  }): RoleEntity {
    return new RoleEntity(
      crypto.randomUUID(),
      props.name,
      props.description,
      props.permissions ?? [],
      new Date(),
      new Date(),
    );
  }

  /** Rekonstruksi dari data DB */
  static reconstitute(props: {
    id: string;
    name: string;
    description: string;
    permissions: PermissionEntity[];
    createdAt: Date;
    updatedAt: Date;
  }): RoleEntity {
    return new RoleEntity(
      props.id, props.name, props.description,
      props.permissions, props.createdAt, props.updatedAt,
    );
  }

  // ─── Business Methods ──────────────────────────────────

  /** Tambahkan permission ke role — idempotent */
  addPermission(permission: PermissionEntity): void {
    const exists = this.permissions.some((p) => p.key === permission.key);
    if (!exists) {
      this.permissions = [...this.permissions, permission];
      this.updatedAt = new Date();
    }
  }

  /** Hapus permission dari role */
  removePermission(permissionKey: string): void {
    this.permissions = this.permissions.filter((p) => p.key !== permissionKey);
    this.updatedAt = new Date();
  }

  /** Cek apakah role memiliki permission tertentu */
  hasPermission(permissionKey: string): boolean {
    return this.permissions.some((p) => p.key === permissionKey);
  }

  /** Ambil semua permission key */
  getPermissionKeys(): string[] {
    return this.permissions.map((p) => p.key);
  }
}
```

---

## PermissionEntity (Value Object)

`Permission` adalah value object yang merepresentasikan satu izin granular. Tidak memiliki identitas independen — hanya hidup dalam konteks `RoleEntity`.

```typescript
export class PermissionEntity {
  constructor(
    public readonly id: string,
    public readonly key: string,       // contoh: "users:write", "roles:assign"
    public readonly description: string,
  ) {}

  /** Konvensi penamaan: "<resource>:<action>" */
  static isValidKey(key: string): boolean {
    return /^[a-z_]+:[a-z_]+$/.test(key);
  }
}
```

**Konvensi Permission Key:**

| Key | Resource | Action | Deskripsi |
|---|---|---|---|
| `users:read` | users | read | Membaca data pengguna |
| `users:write` | users | write | Membuat/mengubah pengguna |
| `users:delete` | users | delete | Menghapus pengguna |
| `roles:read` | roles | read | Membaca data peran |
| `roles:assign` | roles | assign | Memberikan peran ke pengguna |
| `tasks:read` | tasks | read | Membaca task |
| `tasks:write` | tasks | write | Membuat/mengubah task |
| `tasks:assign` | tasks | assign | Menugaskan task ke pengguna |

---

## Contoh Penggunaan Entity

```typescript
// Membuat role ADMIN baru
const adminRole = RoleEntity.create({
  name: 'ADMIN',
  description: 'System administrator with full access',
});

adminRole.addPermission(new PermissionEntity('1', 'users:read', 'Read users'));
adminRole.addPermission(new PermissionEntity('2', 'users:write', 'Write users'));
adminRole.addPermission(new PermissionEntity('3', 'users:delete', 'Delete users'));

// Cek permission
adminRole.hasPermission('users:delete');  // true
adminRole.hasPermission('tasks:assign');  // false
```
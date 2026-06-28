# 🧬 User — Domain Entity

## 📄 user.entity.ts

`UserEntity` adalah representasi bisnis dari pengguna dalam sistem. Ini bukan sekedar DTO atau model database — ia mengandung **identitas**, **state**, dan **aturan bisnis** yang harus selalu terpenuhi (invariant).

---

## Struktur Entity

```typescript
export class UserEntity {
  private constructor(
    public readonly id: string,
    public name: string,
    public email: string,
    private passwordHash: string,
    public isActive: boolean,
    public roles: string[],          // list of role IDs
    public readonly createdAt: Date,
    public updatedAt: Date,
  ) {}

  // ─── Factory Methods ───────────────────────────────────

  /** Membuat instance user baru (belum disimpan ke DB) */
  static create(props: {
    name: string;
    email: string;
    passwordHash: string;
  }): UserEntity {
    return new UserEntity(
      crypto.randomUUID(),
      props.name,
      props.email,
      props.passwordHash,
      true,        // isActive default true
      [],          // roles kosong saat dibuat
      new Date(),
      new Date(),
    );
  }

  /** Merekonstruksi entity dari data yang sudah ada (dari DB) */
  static reconstitute(props: {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    isActive: boolean;
    roles: string[];
    createdAt: Date;
    updatedAt: Date;
  }): UserEntity {
    return new UserEntity(
      props.id, props.name, props.email,
      props.passwordHash, props.isActive,
      props.roles, props.createdAt, props.updatedAt,
    );
  }

  // ─── Business Methods ──────────────────────────────────

  /** Memperbarui profil — hanya field yang diberikan yang berubah */
  updateProfile(props: { name?: string; email?: string }): void {
    if (props.name !== undefined) this.name = props.name;
    if (props.email !== undefined) this.email = props.email;
    this.updatedAt = new Date();
  }

  /** Deaktivasi akun — melempar error jika sudah tidak aktif */
  deactivate(): void {
    if (!this.isActive) {
      throw new UserAlreadyDeactivatedException(this.id);
    }
    this.isActive = false;
    this.updatedAt = new Date();
  }

  /** Memberikan role ke user — idempotent (tidak duplikat) */
  assignRole(roleId: string): void {
    if (!this.roles.includes(roleId)) {
      this.roles = [...this.roles, roleId];
      this.updatedAt = new Date();
    }
  }

  /** Memverifikasi bahwa user aktif sebelum melakukan operasi */
  ensureActive(): void {
    if (!this.isActive) {
      throw new UserDeactivatedException();
    }
  }

  /** Ekspos password hash untuk keperluan autentikasi */
  getPasswordHash(): string {
    return this.passwordHash;
  }

  /** Update password hash setelah hashing dilakukan di luar entity */
  setPasswordHash(hash: string): void {
    this.passwordHash = hash;
    this.updatedAt = new Date();
  }
}
```

---

## Kenapa Ada Dua Factory Method?

| Method | Kapan dipakai | ID | createdAt |
|---|---|---|---|
| `UserEntity.create()` | Membuat user **baru** yang belum pernah ada | Di-generate baru (`UUID`) | `new Date()` |
| `UserEntity.reconstitute()` | Merekonstruksi dari **data DB yang sudah ada** | Dari DB | Dari DB |

**Contoh penggunaan:**

```typescript
// Di CreateUserUseCase — user baru
const user = UserEntity.create({
  name: dto.name,
  email: dto.email,
  passwordHash: await bcrypt.hash(dto.password, 10),
});
await this.userRepository.save(user);

// Di PrismaUserRepository.findById() — dari DB
const user = UserEntity.reconstitute({
  id: record.id,
  name: record.name,
  email: record.email,
  passwordHash: record.passwordHash,
  isActive: record.isActive,
  roles: record.userRoles.map(ur => ur.roleId),
  createdAt: record.createdAt,
  updatedAt: record.updatedAt,
});
```

---

## Invariant yang Dijaga Entity

| Invariant | Dijaga oleh | Error yang dilempar |
|---|---|---|
| User tidak bisa diduplikasi (email unik) | `IUserRepository.existsByEmail()` di use-case | `UserAlreadyExistsException` |
| User tidak aktif tidak bisa dioperasikan | `user.ensureActive()` | `UserDeactivatedException` |
| User yang sudah deaktif tidak bisa dideaktif lagi | `user.deactivate()` | `UserAlreadyDeactivatedException` |
| Role tidak boleh duplikat | `user.assignRole()` (idempotent) | — |
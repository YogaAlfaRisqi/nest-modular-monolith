# ⚙️ User — Use Cases

Layer use-case mengandung **logika aplikasi** — orkestrasi alur bisnis menggunakan domain entity dan repository interface. Setiap use-case merepresentasikan satu operasi yang dapat dilakukan oleh sistem.

---

## 📁 Struktur

```
use-cases/
├── create-user/
│   ├── create-user.use-case.ts
│   └── create-user.use-case.spec.ts
├── get-user/
│   ├── get-user.use-case.ts
│   └── get-user.use-case.spec.ts
├── update-user/
│   ├── update-user.use-case.ts
│   └── update-user.use-case.spec.ts
├── deactivate-user/
│   ├── deactivate-user.use-case.ts
│   └── deactivate-user.use-case.spec.ts
├── assign-role/
│   ├── assign-role.use-case.ts
│   └── assign-role.use-case.spec.ts
└── README.md
```

---

## 📋 Ringkasan Use Cases

| Use Case | Input | Output | Error |
|---|---|---|---|
| `CreateUser` | `{ name, email, password }` | `UserEntity` | `UserAlreadyExistsException` |
| `GetUser` | `{ id }` | `UserEntity` | `UserNotFoundException` |
| `UpdateUser` | `{ id, name?, email? }` | `UserEntity` | `UserNotFoundException` |
| `DeactivateUser` | `{ id }` | `void` | `UserNotFoundException`, `UserAlreadyDeactivatedException` |
| `AssignRole` | `{ userId, roleId }` | `void` | `UserNotFoundException` |

---

## ⚙️ CreateUser

Membuat akun pengguna baru setelah memvalidasi keunikan email dan meng-hash password.

```typescript
// Input
type CreateUserInput = {
  name: string;
  email: string;
  password: string;    // plain text — akan di-hash di sini
};

// Alur
async execute(input: CreateUserInput): Promise<UserEntity> {
  // 1. Cek duplikasi email
  const exists = await this.userRepository.existsByEmail(input.email);
  if (exists) throw new UserAlreadyExistsException(input.email);

  // 2. Hash password
  const passwordHash = await bcrypt.hash(input.password, 10);

  // 3. Buat entity baru
  const user = UserEntity.create({
    name: input.name,
    email: input.email,
    passwordHash,
  });

  // 4. Simpan ke database
  await this.userRepository.save(user);

  return user;
}
```

---

## ⚙️ GetUser

Mengambil data pengguna berdasarkan ID. Melempar error jika tidak ditemukan.

```typescript
type GetUserInput = { id: string };

async execute({ id }: GetUserInput): Promise<UserEntity> {
  const user = await this.userRepository.findById(id);
  if (!user) throw new UserNotFoundException(id);
  return user;
}
```

---

## ⚙️ UpdateUser

Memperbarui profil pengguna. Hanya field yang dikirim yang diubah (partial update).

```typescript
type UpdateUserInput = {
  id: string;
  name?: string;
  email?: string;
};

async execute(input: UpdateUserInput): Promise<UserEntity> {
  // 1. Ambil entity yang ada
  const user = await this.userRepository.findById(input.id);
  if (!user) throw new UserNotFoundException(input.id);

  // 2. Validasi jika email baru sudah dipakai user lain
  if (input.email && input.email !== user.email) {
    const emailTaken = await this.userRepository.existsByEmail(input.email);
    if (emailTaken) throw new UserAlreadyExistsException(input.email);
  }

  // 3. Update via domain method (menjaga invariant)
  user.updateProfile({ name: input.name, email: input.email });

  // 4. Simpan perubahan
  await this.userRepository.save(user);

  return user;
}
```

---

## ⚙️ DeactivateUser

Menonaktifkan akun pengguna. Idempotency dijaga oleh domain entity.

```typescript
type DeactivateUserInput = { id: string };

async execute({ id }: DeactivateUserInput): Promise<void> {
  // 1. Ambil entity
  const user = await this.userRepository.findById(id);
  if (!user) throw new UserNotFoundException(id);

  // 2. Domain method menjaga invariant (melempar jika sudah deaktif)
  user.deactivate();

  // 3. Simpan
  await this.userRepository.save(user);
}
```

---

## ⚙️ AssignRole

Memberikan role kepada pengguna. Operasi bersifat idempotent.

```typescript
type AssignRoleInput = {
  userId: string;
  roleId: string;
};

async execute(input: AssignRoleInput): Promise<void> {
  // 1. Validasi user exists
  const user = await this.userRepository.findById(input.userId);
  if (!user) throw new UserNotFoundException(input.userId);

  // 2. Validasi user aktif
  user.ensureActive();

  // 3. Assign role (idempotent di entity)
  user.assignRole(input.roleId);

  // 4. Simpan
  await this.userRepository.save(user);
}
```

---

## 🧪 Pola Unit Test

Setiap use-case ditest menggunakan **mock repository** — tanpa database nyata:

```typescript
// create-user.use-case.spec.ts
describe('CreateUserUseCase', () => {
  let useCase: CreateUserUseCase;
  let mockRepo: jest.Mocked<IUserRepository>;

  beforeEach(() => {
    mockRepo = {
      save: jest.fn(),
      findById: jest.fn(),
      findByEmail: jest.fn(),
      existsByEmail: jest.fn(),
      findAll: jest.fn(),
      delete: jest.fn(),
    };
    useCase = new CreateUserUseCase(mockRepo);
  });

  it('should create user when email is not taken', async () => {
    mockRepo.existsByEmail.mockResolvedValue(false);
    mockRepo.save.mockResolvedValue(undefined);

    const result = await useCase.execute({
      name: 'John',
      email: 'john@example.com',
      password: 'secret',
    });

    expect(result.email).toBe('john@example.com');
    expect(mockRepo.save).toHaveBeenCalledWith(expect.any(UserEntity));
  });

  it('should throw UserAlreadyExistsException when email is taken', async () => {
    mockRepo.existsByEmail.mockResolvedValue(true);

    await expect(
      useCase.execute({ name: 'John', email: 'john@example.com', password: 'secret' }),
    ).rejects.toThrow(UserAlreadyExistsException);
  });
});
```
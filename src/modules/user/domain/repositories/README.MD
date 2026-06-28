# 📦 User — Repository Interface

## 📄 user.repository.interface.ts

`IUserRepository` adalah **kontrak abstrak** yang mendefinisikan operasi persistensi data user. Use-case hanya mengenal interface ini — bukan `PrismaUserRepository` secara langsung. Ini adalah penerapan **Dependency Inversion Principle**.

---

## Interface

```typescript
export const USER_REPOSITORY = Symbol('IUserRepository');

export interface IUserRepository {
  /** Simpan user baru atau update yang sudah ada (upsert) */
  save(user: UserEntity): Promise<void>;

  /** Cari user berdasarkan ID unik */
  findById(id: string): Promise<UserEntity | null>;

  /** Cari user berdasarkan alamat email */
  findByEmail(email: string): Promise<UserEntity | null>;

  /** Cek apakah email sudah digunakan user lain */
  existsByEmail(email: string): Promise<boolean>;

  /** Cari semua user (dengan paginasi opsional) */
  findAll(options?: { skip?: number; take?: number }): Promise<UserEntity[]>;

  /** Hapus user berdasarkan ID (soft delete via deactivate lebih disarankan) */
  delete(id: string): Promise<void>;
}
```

---

## Injection Token

`USER_REPOSITORY` adalah Symbol yang digunakan sebagai injection token NestJS, menghindari konflik nama string:

```typescript
// Di user.module.ts — binding interface ke implementasi
{
  provide: USER_REPOSITORY,
  useClass: PrismaUserRepository,
}

// Di use-case — inject via token
@Injectable()
export class CreateUserUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}
}
```

---

## Mengapa Bukan Langsung Prisma?

```
Tanpa DIP (❌):                   Dengan DIP (✅):
                                  
CreateUserUseCase                 CreateUserUseCase
    │                                 │
    │ bergantung langsung             │ bergantung pada
    ▼                                 ▼
PrismaUserRepository              IUserRepository (interface)
                                      │
                                      │ diimplementasikan oleh
                                      ▼
                                  PrismaUserRepository
```

Keuntungan pendekatan interface:
- Use-case bisa ditest dengan **mock repository** tanpa database nyata
- Repository bisa diganti (MongoDB, in-memory, dll) tanpa mengubah use-case
- Dependency hanya mengalir satu arah (dari infra ke domain, bukan sebaliknya)

---

## Contoh Mock di Unit Test

```typescript
// create-user.use-case.spec.ts
const mockUserRepository: IUserRepository = {
  save: jest.fn(),
  findById: jest.fn(),
  findByEmail: jest.fn().mockResolvedValue(null), // belum ada user
  existsByEmail: jest.fn().mockResolvedValue(false),
  findAll: jest.fn(),
  delete: jest.fn(),
};

describe('CreateUserUseCase', () => {
  let useCase: CreateUserUseCase;

  beforeEach(() => {
    useCase = new CreateUserUseCase(mockUserRepository);
  });

  it('should create a user successfully', async () => {
    const result = await useCase.execute({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
    });

    expect(mockUserRepository.save).toHaveBeenCalledTimes(1);
    expect(result.email).toBe('john@example.com');
  });
});
```
# 👤 Module: User

Modul `user` adalah **bounded context** yang bertanggung jawab penuh atas siklus hidup pengguna dalam sistem — mulai dari pendaftaran, pengambilan profil, pembaruan data, deaktivasi akun, hingga pemberian peran.

---

## 📁 Struktur

```
user/
├── domain/                         # Layer 1: Inti bisnis domain user
│   ├── entities/                   #   UserEntity — objek bisnis utama
│   ├── repositories/               #   IUserRepository — kontrak persistensi
│   └── errors/                     #   Domain error spesifik user
│
├── use-cases/                      # Layer 2: Alur bisnis (satu use-case per operasi)
│   ├── create-user/
│   ├── get-user/
│   ├── update-user/
│   ├── deactivate-user/
│   └── assign-role/
│
├── infrastructure/                 # Layer 3: Implementasi teknis
│   ├── controllers/                #   HTTP endpoints
│   ├── repositories/               #   Prisma implementation
│   ├── dto/                        #   Input validation
│   └── mappers/                    #   DB model ↔ Domain entity
│
├── public/                         # Facade API untuk modul lain
├── adapters/                       # (kosong — user tidak bergantung ke modul lain)
├── user.module.ts                  # NestJS module definition
└── index.ts                        # Barrel exports
```

---

## 🗺️ Dependency Map

```
UserController
     │ inject
     ▼
CreateUserUseCase / GetUserUseCase / ...
     │ inject (via interface)
     ▼
IUserRepository
     │ implemented by
     ▼
PrismaUserRepository
     │ uses
     ▼
PrismaService (dari @shared/prisma)
```

Modul User **tidak bergantung** pada modul lain (User, Role, Auth). Modul lain yang membutuhkan data user akan mengakses melalui `UserPublicService`.

---

## 📋 Use Cases

| Use Case | Input | Output | Error yang Mungkin |
|---|---|---|---|
| `CreateUser` | name, email, password | `UserEntity` | `UserAlreadyExistsException` |
| `GetUser` | id | `UserEntity` | `UserNotFoundException` |
| `UpdateUser` | id, name?, email? | `UserEntity` | `UserNotFoundException` |
| `DeactivateUser` | id | `void` | `UserNotFoundException`, `UserAlreadyDeactivatedException` |
| `AssignRole` | userId, roleId | `void` | `UserNotFoundException`, `RoleNotFoundException` |

---

## 🌐 HTTP Endpoints

| Method | Path | Guard | Deskripsi |
|---|---|---|---|
| `POST` | `/users` | `@Roles('ADMIN')` | Buat user baru |
| `GET` | `/users/:id` | JWT | Ambil profil user |
| `PATCH` | `/users/:id` | JWT | Update profil user |
| `PATCH` | `/users/:id/deactivate` | `@Roles('ADMIN')` | Deaktivasi user |
| `POST` | `/users/:id/roles` | `@Roles('ADMIN')` | Assign role ke user |

---

## 📂 Detail Sub-folder

| Folder | Dokumen Detail |
|---|---|
| `domain/` | [domain/README.md](domain/README.md) |
| `domain/entities/` | [domain/entities/README.md](domain/entities/README.md) |
| `domain/repositories/` | [domain/repositories/README.md](domain/repositories/README.md) |
| `domain/errors/` | [domain/errors/README.md](domain/errors/README.md) |
| `use-cases/` | [use-cases/README.md](use-cases/README.md) |
| `infrastructure/controllers/` | [infrastructure/controllers/README.md](infrastructure/controllers/README.md) |
| `infrastructure/repositories/` | [infrastructure/repositories/README.md](infrastructure/repositories/README.md) |
| `infrastructure/dto/` | [infrastructure/dto/README.md](infrastructure/dto/README.md) |
| `infrastructure/mappers/` | [infrastructure/mappers/README.md](infrastructure/mappers/README.md) |
| `public/` | [public/README.md](public/README.md) |

---

## 🔧 user.module.ts

```typescript
import { Module } from '@nestjs/common';
import { UserController } from './infrastructure/controllers/user.controller';
import { PrismaUserRepository } from './infrastructure/repositories/prisma-user.repository';
import { CreateUserUseCase } from './use-cases/create-user/create-user.use-case';
import { GetUserUseCase } from './use-cases/get-user/get-user.use-case';
import { UpdateUserUseCase } from './use-cases/update-user/update-user.use-case';
import { DeactivateUserUseCase } from './use-cases/deactivate-user/deactivate-user.use-case';
import { AssignRoleUseCase } from './use-cases/assign-role/assign-role.use-case';
import { UserPublicService } from './public/user-public.service';
import { USER_REPOSITORY } from './domain/repositories/user.repository.interface';

@Module({
  controllers: [UserController],
  providers: [
    { provide: USER_REPOSITORY, useClass: PrismaUserRepository },
    CreateUserUseCase,
    GetUserUseCase,
    UpdateUserUseCase,
    DeactivateUserUseCase,
    AssignRoleUseCase,
    UserPublicService,
  ],
  exports: [UserPublicService],
})
export class UserModule {}
```

---

## 📤 index.ts — Public API

Hanya yang ada di `index.ts` yang boleh diimpor oleh modul lain:

```typescript
export { UserPublicService } from './public/user-public.service';
export { IUserPublicService } from './public/user-public.service.interface';
export type { UserPublicData } from './public/user-public.service.interface';
```
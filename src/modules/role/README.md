# 🔑 Module: Role

Modul `role` adalah **bounded context** yang bertanggung jawab atas manajemen peran (*roles*) dan izin (*permissions*) dalam sistem Role-Based Access Control (RBAC). Modul ini menyediakan kapabilitas untuk membaca peran, mendapatkan peran milik pengguna, dan memvalidasi apakah pengguna memiliki izin tertentu.

---

## 📁 Struktur

```
role/
├── domain/                         # Layer 1: Inti bisnis domain role
│   ├── entities/                   #   RoleEntity — objek bisnis peran
│   ├── repositories/               #   IRoleRepository — kontrak persistensi
│   └── errors/                     #   Domain error spesifik role
│
├── use-cases/                      # Layer 2: Alur bisnis
│   ├── get-role/
│   ├── get-roles-by-user/
│   └── validate-permission/
│
├── infrastructure/                 # Layer 3: Implementasi teknis
│   ├── controllers/                #   HTTP endpoints
│   ├── repositories/               #   Prisma implementation
│   ├── dto/                        #   Input validation
│   └── mappers/                    #   DB model ↔ Domain entity
│
├── public/                         # Facade API untuk modul lain
├── adapters/                       # (kosong — Role tidak bergantung modul lain)
├── role.module.ts                  # NestJS module definition
└── index.ts                        # Barrel exports
```

---

## 🗺️ Dependency Map

```
RoleController
     │ inject
     ▼
GetRoleUseCase / GetRolesByUserUseCase / ValidatePermissionUseCase
     │ inject (via interface)
     ▼
IRoleRepository
     │ implemented by
     ▼
PrismaRoleRepository
     │ uses
     ▼
PrismaService
```

Sama seperti modul User, modul Role **tidak bergantung** ke modul lain. Modul lain (Auth, dll) mengakses modul Role melalui `RolePublicService`.

---

## 📋 Use Cases

| Use Case | Input | Output | Error yang Mungkin |
|---|---|---|---|
| `GetRole` | `roleId` | `RoleEntity` | `RoleNotFoundException` |
| `GetRolesByUser` | `userId` | `RoleEntity[]` | — (array kosong jika tidak ada) |
| `ValidatePermission` | `userId, permission` | `boolean` | — |

---

## 🌐 HTTP Endpoints

| Method | Path | Guard | Deskripsi |
|---|---|---|---|
| `POST` | `/roles` | `@Roles('ADMIN')` | Buat role baru |
| `GET` | `/roles/:id` | JWT | Ambil detail role |
| `GET` | `/roles/user/:userId` | JWT | Ambil semua role milik user |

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

## 🔧 role.module.ts

```typescript
import { Module } from '@nestjs/common';
import { RoleController } from './infrastructure/controllers/role.controller';
import { PrismaRoleRepository } from './infrastructure/repositories/prisma-role.repository';
import { GetRoleUseCase } from './use-cases/get-role/get-role.use-case';
import { GetRolesByUserUseCase } from './use-cases/get-roles-by-user/get-roles-by-user.use-case';
import { ValidatePermissionUseCase } from './use-cases/validate-permission/validate-permission.use-case';
import { RolePublicService } from './public/role-public.service';
import { ROLE_REPOSITORY } from './domain/repositories/role.repository.interface';

@Module({
  controllers: [RoleController],
  providers: [
    { provide: ROLE_REPOSITORY, useClass: PrismaRoleRepository },
    GetRoleUseCase,
    GetRolesByUserUseCase,
    ValidatePermissionUseCase,
    RolePublicService,
  ],
  exports: [RolePublicService],
})
export class RoleModule {}
```

---

## 📤 index.ts — Public API

```typescript
export { RolePublicService } from './public/role-public.service';
export { IRolePublicService } from './public/role-public.service.interface';
export type { RolePublicData, PermissionPublicData } from './public/role-public.service.interface';
```
# 🌐 Role — Controllers

## 📄 role.controller.ts

Menangani HTTP request yang berkaitan dengan operasi role. Endpoint ini umumnya hanya diakses oleh admin untuk manajemen sistem RBAC.

---

## Endpoint

| Method | Path | Guard | Deskripsi |
|---|---|---|---|
| `POST` | `/roles` | `@Roles('ADMIN')` | Buat role baru |
| `GET` | `/roles` | `@Roles('ADMIN')` | List semua role |
| `GET` | `/roles/:id` | JWT | Ambil detail role beserta permissions |
| `GET` | `/roles/user/:userId` | JWT | Ambil semua role milik user |

---

## Implementasi

```typescript
import { Controller, Get, Post, Param, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { Roles } from '@shared/decorators/roles.decorator';
import { GetRoleUseCase } from '../../use-cases/get-role/get-role.use-case';
import { GetRolesByUserUseCase } from '../../use-cases/get-roles-by-user/get-roles-by-user.use-case';
import { CreateRoleDto } from '../dto/create-role.dto';
import { RoleMapper } from '../mappers/role.mapper';

@Controller('roles')
export class RoleController {
  constructor(
    private readonly getRoleUseCase: GetRoleUseCase,
    private readonly getRolesByUserUseCase: GetRolesByUserUseCase,
  ) {}

  @Roles('ADMIN')
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateRoleDto) {
    // Use-case create role akan diimplementasikan sesuai kebutuhan
    // ...
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const role = await this.getRoleUseCase.execute({ roleId: id });
    return RoleMapper.toResponse(role);
  }

  @Get('user/:userId')
  async findByUser(@Param('userId') userId: string) {
    const roles = await this.getRolesByUserUseCase.execute({ userId });
    return roles.map(RoleMapper.toResponse);
  }
}
```

---

## Contoh Response

**GET /roles/:id**
```json
{
  "id": "uuid-role-1",
  "name": "ADMIN",
  "description": "System administrator",
  "permissions": [
    { "id": "perm-1", "key": "users:read", "description": "Read users" },
    { "id": "perm-2", "key": "users:write", "description": "Write users" },
    { "id": "perm-3", "key": "users:delete", "description": "Delete users" }
  ],
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```
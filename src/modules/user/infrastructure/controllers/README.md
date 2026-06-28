# 🌐 User — Controllers

## 📄 user.controller.ts

Controller bertanggung jawab menerima HTTP request, mendelegasikan eksekusi ke use-case yang tepat, lalu mengembalikan HTTP response. Controller **tidak mengandung logika bisnis** — ia hanya jembatan antara HTTP dan use-case.

---

## Endpoint

| Method | Path | Guard | Body/Param | Response |
|---|---|---|---|---|
| `POST` | `/users` | `@Roles('ADMIN')` | `CreateUserDto` | `201 UserResponse` |
| `GET` | `/users/:id` | JWT | `id: string` | `200 UserResponse` |
| `PATCH` | `/users/:id` | JWT | `UpdateUserDto` | `200 UserResponse` |
| `PATCH` | `/users/:id/deactivate` | `@Roles('ADMIN')` | `id: string` | `204 No Content` |
| `POST` | `/users/:id/roles` | `@Roles('ADMIN')` | `AssignRoleDto` | `204 No Content` |

---

## Implementasi

```typescript
import {
  Controller, Get, Post, Patch, Param, Body,
  HttpCode, HttpStatus,
} from '@nestjs/common';
import { Roles } from '@shared/decorators/roles.decorator';
import { CurrentUser } from '@shared/decorators/current-user.decorator';
import { RequestUser } from '@shared/types/request-user.type';
import { CreateUserUseCase } from '../../use-cases/create-user/create-user.use-case';
import { GetUserUseCase } from '../../use-cases/get-user/get-user.use-case';
import { UpdateUserUseCase } from '../../use-cases/update-user/update-user.use-case';
import { DeactivateUserUseCase } from '../../use-cases/deactivate-user/deactivate-user.use-case';
import { AssignRoleUseCase } from '../../use-cases/assign-role/assign-role.use-case';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { AssignRoleDto } from '../dto/assign-role.dto';
import { UserMapper } from '../mappers/user.mapper';

@Controller('users')
export class UserController {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly deactivateUserUseCase: DeactivateUserUseCase,
    private readonly assignRoleUseCase: AssignRoleUseCase,
  ) {}

  @Roles('ADMIN')
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateUserDto) {
    const user = await this.createUserUseCase.execute({
      name: dto.name,
      email: dto.email,
      password: dto.password,
    });
    return UserMapper.toResponse(user);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const user = await this.getUserUseCase.execute({ id });
    return UserMapper.toResponse(user);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
    @CurrentUser() requester: RequestUser,
  ) {
    // Hanya ADMIN atau user itu sendiri yang boleh update
    const user = await this.updateUserUseCase.execute({
      id,
      name: dto.name,
      email: dto.email,
    });
    return UserMapper.toResponse(user);
  }

  @Roles('ADMIN')
  @Patch(':id/deactivate')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deactivate(@Param('id') id: string) {
    await this.deactivateUserUseCase.execute({ id });
  }

  @Roles('ADMIN')
  @Post(':id/roles')
  @HttpCode(HttpStatus.NO_CONTENT)
  async assignRole(
    @Param('id') userId: string,
    @Body() dto: AssignRoleDto,
  ) {
    await this.assignRoleUseCase.execute({
      userId,
      roleId: dto.roleId,
    });
  }
}
```

---

## Tanggung Jawab Controller

```
✅ Menerima dan memvalidasi HTTP request (via DTO + class-validator)
✅ Memanggil use-case yang tepat dengan input yang sudah dibersihkan
✅ Mengkonversi output domain entity ke response DTO via Mapper
✅ Menentukan HTTP status code yang sesuai
✅ Menerapkan guard (@Roles, @Permissions, @Public)

❌ Tidak mengandung logika bisnis
❌ Tidak langsung mengakses repository atau Prisma
❌ Tidak membuat keputusan bisnis (apakah user boleh diupdate, dll)
```
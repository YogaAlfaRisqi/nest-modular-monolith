# 🎨 Shared — Decorators

Menyediakan custom decorator NestJS yang digunakan di seluruh controller untuk membaca data dari request context dan mendefinisikan metadata otorisasi.

---

## 📁 File

```
decorators/
├── current-user.decorator.ts    # Ambil user dari JWT payload
├── roles.decorator.ts           # Tandai role yang dibutuhkan endpoint
├── permissions.decorator.ts     # Tandai permission yang dibutuhkan
├── public.decorator.ts          # Tandai endpoint sebagai publik
└── README.md
```

---

## 📄 current-user.decorator.ts

Parameter decorator untuk mengekstrak data user yang sudah diautentikasi dari request object. Data ini diisi oleh `JwtStrategy` setelah token berhasil divalidasi.

```typescript
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { RequestUser } from '@shared/types/request-user.type';

export const CurrentUser = createParamDecorator(
  (data: keyof RequestUser | undefined, ctx: ExecutionContext): RequestUser | unknown => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as RequestUser;

    // Jika ada field spesifik yang diminta: @CurrentUser('id')
    return data ? user?.[data] : user;
  },
);
```

**Cara Penggunaan:**

```typescript
// Ambil seluruh object user
@Get('me')
getProfile(@CurrentUser() user: RequestUser) {
  return user;
}

// Ambil field tertentu saja
@Get('me/id')
getId(@CurrentUser('id') userId: string) {
  return { userId };
}

// Ambil roles saja
@Get('me/roles')
getRoles(@CurrentUser('roles') roles: string[]) {
  return { roles };
}
```

---

## 📄 roles.decorator.ts

Method/class decorator untuk mendefinisikan role yang diperlukan agar request diizinkan. Dibaca oleh `RolesGuard`.

```typescript
import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
```

**Cara Penggunaan:**

```typescript
// Hanya ADMIN
@Roles('ADMIN')
@Delete(':id')
deleteUser() { ... }

// ADMIN atau MANAGER (salah satu)
@Roles('ADMIN', 'MANAGER')
@Get()
listUsers() { ... }

// Diterapkan ke seluruh controller
@Roles('ADMIN')
@Controller('admin')
export class AdminController { ... }
```

---

## 📄 permissions.decorator.ts

Method decorator untuk mendefinisikan izin granular yang diperlukan. Dibaca oleh `PermissionsGuard`. Lebih spesifik dari roles — memungkinkan kontrol akses level operasi.

```typescript
import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';
export const Permissions = (...permissions: string[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
```

**Konvensi Penamaan Permission:** `<resource>:<action>`

```typescript
// Permission tunggal
@Permissions('users:write')
@Post()
createUser() { ... }

// Multiple permissions (semua harus terpenuhi — AND logic)
@Permissions('users:read', 'users:export')
@Get('export')
exportUsers() { ... }

// Contoh permission yang umum digunakan
// users:read       → membaca data user
// users:write      → membuat/mengubah user
// users:delete     → menghapus user
// roles:assign     → menugaskan role ke user
// tasks:assign     → menugaskan task ke user
```

---

## 📄 public.decorator.ts

Method/class decorator untuk menandai endpoint sebagai **publik** — melewati `JwtAuthGuard` tanpa perlu token.

```typescript
import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
```

**Cara Penggunaan:**

```typescript
@Controller('auth')
export class AuthController {

  // ✅ Endpoint publik — tidak butuh JWT
  @Public()
  @Post('login')
  login(@Body() dto: LoginDto) { ... }

  @Public()
  @Post('register')
  register(@Body() dto: RegisterDto) { ... }

  // ✅ Endpoint terproteksi — butuh JWT
  @Post('logout')
  logout(@CurrentUser('sessionId') sessionId: string) { ... }

  // ✅ Melewati auth untuk seluruh controller
  @Public()
  @Controller('health')
  export class HealthController { ... }
}
```

---

## 📋 Kombinasi Decorator

```typescript
@Controller('users')
export class UserController {

  @Public()
  @Get('health')
  healthCheck() { return 'ok'; }           // Bebas diakses

  @Get('me')
  getMe(@CurrentUser() user: RequestUser) { ... }  // Login saja

  @Roles('ADMIN')
  @Get()
  listAll() { ... }                        // Harus role ADMIN

  @Roles('ADMIN', 'MANAGER')
  @Permissions('users:write')
  @Post()
  create(@Body() dto: CreateUserDto) { ... }  // Role + permission

  @Roles('ADMIN')
  @Permissions('users:delete')
  @Delete(':id')
  remove(@Param('id') id: string) { ... }
}
```
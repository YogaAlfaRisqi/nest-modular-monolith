# 🛡️ Shared — Guards

Menyediakan tiga guard utama yang bekerja bersama untuk melindungi endpoint HTTP: autentikasi JWT, otorisasi berbasis peran (RBAC), dan otorisasi berbasis izin granular.

---

## 📁 File

```
guards/
├── jwt-auth.guard.ts       # Validasi Bearer token JWT
├── roles.guard.ts          # Otorisasi berbasis Role
├── permissions.guard.ts    # Otorisasi berbasis Permission
└── README.md
```

---

## 📄 jwt-auth.guard.ts

Meng-extend `AuthGuard('jwt')` dari Passport dan menambahkan dukungan untuk endpoint publik via decorator `@Public()`.

**Alur Kerja:**

```
Request masuk
     │
     ▼
Apakah endpoint ditandai @Public()?
     │
  Ya ▼                    Tidak ▼
Lewati guard         Ekstrak Bearer token dari header
     │                       │
     ▼              Apakah token valid?
  next()            │
                 Ya ▼                   Tidak ▼
              Attach user ke request   Throw 401 UnauthorizedException
              (req.user = JwtPayload)
```

```typescript
import { ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { IS_PUBLIC_KEY } from '@shared/decorators/public.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) return true;
    return super.canActivate(context);
  }
}
```

**Mendaftarkan sebagai Global Guard:**

```typescript
// app.module.ts
import { APP_GUARD } from '@nestjs/core';

providers: [
  { provide: APP_GUARD, useClass: JwtAuthGuard },
  { provide: APP_GUARD, useClass: RolesGuard },
  { provide: APP_GUARD, useClass: PermissionsGuard },
]
```

---

## 📄 roles.guard.ts

Memvalidasi bahwa user yang terautentikasi memiliki setidaknya satu role yang dipersyaratkan oleh endpoint.

**Alur Kerja:**

```
Request (sudah melewati JwtAuthGuard)
     │
     ▼
Baca metadata @Roles() dari endpoint
     │
Tidak ada metadata? → Lewati (akses diizinkan)
     │
Ada metadata ↓
     │
Ambil req.user.roles dari JWT payload
     │
Apakah ada irisan antara user.roles dan required roles?
     │
  Ya ▼          Tidak ▼
 Lanjut      Throw 403 ForbiddenException
```

```typescript
import { CanActivate, ExecutionContext, Injectable, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '@shared/decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) return true;

    const { user } = context.switchToHttp().getRequest();
    const hasRole = requiredRoles.some((role) => user.roles?.includes(role));

    if (!hasRole) {
      throw new ForbiddenException('Insufficient role');
    }

    return true;
  }
}
```

---

## 📄 permissions.guard.ts

Memvalidasi izin granular (permission) yang dimiliki user. Lebih spesifik dari RolesGuard — cocok untuk kontrol akses level operasi.

**Alur Kerja:**

```
Request (sudah melewati JwtAuthGuard & RolesGuard)
     │
     ▼
Baca metadata @Permissions() dari endpoint
     │
Tidak ada metadata? → Lewati
     │
Ada metadata ↓
     │
Ambil req.user.permissions dari JWT payload
     │
Apakah SEMUA required permissions terpenuhi?
     │
  Ya ▼          Tidak ▼
 Lanjut      Throw 403 ForbiddenException
```

```typescript
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions || requiredPermissions.length === 0) return true;

    const { user } = context.switchToHttp().getRequest();
    const hasAll = requiredPermissions.every((perm) =>
      user.permissions?.includes(perm),
    );

    if (!hasAll) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return true;
  }
}
```

---

## 🔑 Urutan Eksekusi Guard

Guard dieksekusi berurutan sesuai urutan pendaftaran di `providers`:

```
Request
  │
  ▼
JwtAuthGuard     ← 1. Validasi token
  │
  ▼
RolesGuard       ← 2. Cek role
  │
  ▼
PermissionsGuard ← 3. Cek permission granular
  │
  ▼
Controller Handler
```

---

## 📋 Contoh Penggunaan di Controller

```typescript
@Controller('users')
export class UserController {
  // ① Public endpoint — tidak perlu auth
  @Public()
  @Get('health')
  health() { return 'ok'; }

  // ② Hanya perlu login (JWT valid)
  @Get('me')
  getProfile(@CurrentUser() user: RequestUser) { ... }

  // ③ Perlu role ADMIN
  @Roles('ADMIN')
  @Get()
  getAllUsers() { ... }

  // ④ Perlu permission spesifik
  @Permissions('users:write')
  @Post()
  createUser(@Body() dto: CreateUserDto) { ... }

  // ⑤ Kombinasi role + permission
  @Roles('ADMIN', 'MANAGER')
  @Permissions('users:deactivate')
  @Patch(':id/deactivate')
  deactivateUser(@Param('id') id: string) { ... }
}
```
# 📝 Shared — Types

Menyimpan definisi TypeScript type dan interface yang digunakan bersama di lebih dari satu modul, terutama yang berkaitan dengan data yang mengalir melalui request HTTP dan JWT token.

---

## 📁 File

```
types/
├── jwt-payload.type.ts     # Struktur payload di dalam JWT token
├── request-user.type.ts    # Struktur user yang di-attach ke HTTP request
└── README.md
```

---

## 📄 jwt-payload.type.ts

Mendefinisikan struktur data yang dikodekan di dalam JWT token. Ini adalah kontrak antara `JwtStrategy` (yang membuat payload) dan `CurrentUser` decorator (yang membacanya).

```typescript
export type JwtPayload = {
  /** ID unik pengguna */
  sub: string;

  /** Email pengguna */
  email: string;

  /** ID sesi aktif (untuk validasi & revokasi) */
  sessionId: string;

  /** Daftar nama role yang dimiliki pengguna */
  roles: string[];

  /** Daftar permission granular yang dimiliki pengguna */
  permissions: string[];

  /** Issued At — timestamp pembuatan token (Unix) */
  iat?: number;

  /** Expiration — timestamp kadaluarsa token (Unix) */
  exp?: number;
};
```

**Cara Penggunaan:**

```typescript
// Di JwtStrategy saat sign token
const payload: JwtPayload = {
  sub: user.id,
  email: user.email,
  sessionId: session.id,
  roles: user.roles.map(r => r.name),
  permissions: user.roles.flatMap(r => r.permissions.map(p => p.key)),
};
```

---

## 📄 request-user.type.ts

Mendefinisikan struktur data user yang di-attach ke `req.user` oleh `JwtStrategy.validate()`. Ini adalah apa yang diterima oleh `@CurrentUser()` decorator di controller.

```typescript
export type RequestUser = {
  /** ID unik pengguna */
  id: string;

  /** Email pengguna */
  email: string;

  /** ID sesi yang sedang aktif */
  sessionId: string;

  /** Daftar nama role */
  roles: string[];

  /** Daftar permission granular */
  permissions: string[];
};
```

**Hubungan antara JwtPayload dan RequestUser:**

```typescript
// Di JwtStrategy.validate() — konversi payload ke RequestUser
async validate(payload: JwtPayload): Promise<RequestUser> {
  return {
    id: payload.sub,        // sub → id
    email: payload.email,
    sessionId: payload.sessionId,
    roles: payload.roles,
    permissions: payload.permissions,
  };
}
```

**Perbedaan JwtPayload vs RequestUser:**

| Aspek | `JwtPayload` | `RequestUser` |
|---|---|---|
| Digunakan untuk | Isi/sign token JWT | Data user di request context |
| Field ID | `sub` (standar JWT) | `id` (lebih readable) |
| Dibuat oleh | Auth use-case saat login | `JwtStrategy.validate()` |
| Diakses via | `jwt.verify()` | `@CurrentUser()` decorator |

---

## 💉 Penggunaan di Controller

```typescript
import { RequestUser } from '@shared/types/request-user.type';

@Controller('profile')
export class ProfileController {

  @Get()
  getProfile(@CurrentUser() user: RequestUser) {
    // user.id, user.email, user.roles, user.permissions
    return user;
  }

  @Get('admin-only')
  @Roles('ADMIN')
  adminPage(@CurrentUser('id') userId: string) {
    // Hanya ambil field 'id'
    return { userId };
  }
}
```
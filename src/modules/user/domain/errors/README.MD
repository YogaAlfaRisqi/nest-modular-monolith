# ❌ User — Domain Errors

## 📄 user.errors.ts

Mendefinisikan semua error yang dapat terjadi dalam konteks domain user. Setiap error meng-extend `DomainException` dari shared kernel dan secara otomatis dikonversi ke HTTP response oleh `DomainExceptionFilter`.

---

## Daftar Error

```typescript
import { DomainException } from '@shared/exceptions/domain-exception.base';

// ─── 404 Not Found ────────────────────────────────────────

export class UserNotFoundException extends DomainException {
  readonly statusCode = 404;
  readonly errorCode = 'USER_NOT_FOUND';

  constructor(identifier: string) {
    super(`User "${identifier}" not found`);
  }
}

// ─── 409 Conflict ─────────────────────────────────────────

export class UserAlreadyExistsException extends DomainException {
  readonly statusCode = 409;
  readonly errorCode = 'USER_ALREADY_EXISTS';

  constructor(email: string) {
    super(`User with email "${email}" already exists`);
  }
}

export class UserAlreadyDeactivatedException extends DomainException {
  readonly statusCode = 409;
  readonly errorCode = 'USER_ALREADY_DEACTIVATED';

  constructor(userId: string) {
    super(`User "${userId}" is already deactivated`);
  }
}

// ─── 403 Forbidden ────────────────────────────────────────

export class UserDeactivatedException extends DomainException {
  readonly statusCode = 403;
  readonly errorCode = 'USER_DEACTIVATED';

  constructor() {
    super('User account has been deactivated');
  }
}

export class RoleAlreadyAssignedException extends DomainException {
  readonly statusCode = 409;
  readonly errorCode = 'ROLE_ALREADY_ASSIGNED';

  constructor(userId: string, roleId: string) {
    super(`Role "${roleId}" already assigned to user "${userId}"`);
  }
}
```

---

## Tabel Error

| Class | HTTP Status | Error Code | Kapan Dilempar |
|---|---|---|---|
| `UserNotFoundException` | `404` | `USER_NOT_FOUND` | User tidak ditemukan di DB |
| `UserAlreadyExistsException` | `409` | `USER_ALREADY_EXISTS` | Email sudah terdaftar |
| `UserAlreadyDeactivatedException` | `409` | `USER_ALREADY_DEACTIVATED` | Mencoba deaktivasi user yang sudah tidak aktif |
| `UserDeactivatedException` | `403` | `USER_DEACTIVATED` | User tidak aktif mencoba melakukan operasi |
| `RoleAlreadyAssignedException` | `409` | `ROLE_ALREADY_ASSIGNED` | Role sudah dimiliki user (jika tidak idempotent) |

---

## Contoh HTTP Response Otomatis

Saat `UserNotFoundException` dilempar dari use-case, `DomainExceptionFilter` menghasilkan:

```json
{
  "statusCode": 404,
  "errorCode": "USER_NOT_FOUND",
  "message": "User \"abc-123\" not found",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "path": "/api/users/abc-123"
}
```

---

## Cara Melempar Error di Use-Case

```typescript
// get-user.use-case.ts
async execute(id: string): Promise<UserEntity> {
  const user = await this.userRepository.findById(id);

  if (!user) {
    throw new UserNotFoundException(id);   // ← lempar domain error
  }

  return user;
}

// create-user.use-case.ts
async execute(dto: CreateUserInput): Promise<UserEntity> {
  const exists = await this.userRepository.existsByEmail(dto.email);

  if (exists) {
    throw new UserAlreadyExistsException(dto.email);
  }

  const user = UserEntity.create({ ... });
  await this.userRepository.save(user);
  return user;
}
```
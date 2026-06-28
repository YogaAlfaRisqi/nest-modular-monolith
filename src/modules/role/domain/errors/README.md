# ❌ Role — Domain Errors

## 📄 role.errors.ts

Mendefinisikan error yang spesifik untuk domain role. Setiap error meng-extend `DomainException` dan otomatis dikonversi ke HTTP response oleh global filter.

---

## Daftar Error

```typescript
import { DomainException } from '@shared/exceptions/domain-exception.base';

// ─── 404 Not Found ────────────────────────────────────────

export class RoleNotFoundException extends DomainException {
  readonly statusCode = 404;
  readonly errorCode = 'ROLE_NOT_FOUND';

  constructor(identifier: string) {
    super(`Role "${identifier}" not found`);
  }
}

export class PermissionNotFoundException extends DomainException {
  readonly statusCode = 404;
  readonly errorCode = 'PERMISSION_NOT_FOUND';

  constructor(key: string) {
    super(`Permission with key "${key}" not found`);
  }
}

// ─── 409 Conflict ─────────────────────────────────────────

export class RoleAlreadyExistsException extends DomainException {
  readonly statusCode = 409;
  readonly errorCode = 'ROLE_ALREADY_EXISTS';

  constructor(name: string) {
    super(`Role "${name}" already exists`);
  }
}

export class PermissionAlreadyInRoleException extends DomainException {
  readonly statusCode = 409;
  readonly errorCode = 'PERMISSION_ALREADY_IN_ROLE';

  constructor(permission: string, role: string) {
    super(`Permission "${permission}" already exists in role "${role}"`);
  }
}
```

---

## Tabel Error

| Class | HTTP Status | Error Code | Kapan Dilempar |
|---|---|---|---|
| `RoleNotFoundException` | `404` | `ROLE_NOT_FOUND` | Role tidak ditemukan di DB |
| `PermissionNotFoundException` | `404` | `PERMISSION_NOT_FOUND` | Permission key tidak dikenal |
| `RoleAlreadyExistsException` | `409` | `ROLE_ALREADY_EXISTS` | Nama role sudah ada |
| `PermissionAlreadyInRoleException` | `409` | `PERMISSION_ALREADY_IN_ROLE` | Permission sudah ada di role (jika tidak idempotent) |
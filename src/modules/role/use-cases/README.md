# ⚙️ Role — Use Cases

Layer use-case modul Role mengorkestrasi operasi yang berkaitan dengan peran dan validasi izin pengguna.

---

## 📁 Struktur

```
use-cases/
├── get-role/
│   ├── get-role.use-case.ts
│   └── get-role.use-case.spec.ts
├── get-roles-by-user/
│   ├── get-roles-by-user.use-case.ts
│   └── get-roles-by-user.use-case.spec.ts
├── validate-permission/
│   ├── validate-permission.use-case.ts
│   └── validate-permission.use-case.spec.ts
└── README.md
```

---

## ⚙️ GetRole

Mengambil detail sebuah role berdasarkan ID, termasuk semua permissions yang melekat.

```typescript
type GetRoleInput = { roleId: string };

async execute({ roleId }: GetRoleInput): Promise<RoleEntity> {
  const role = await this.roleRepository.findById(roleId);

  if (!role) {
    throw new RoleNotFoundException(roleId);
  }

  return role;
}
```

**Test:**
```typescript
it('should return role when found', async () => {
  const mockRole = RoleEntity.reconstitute({ id: '1', name: 'ADMIN', ... });
  mockRepo.findById.mockResolvedValue(mockRole);

  const result = await useCase.execute({ roleId: '1' });
  expect(result.name).toBe('ADMIN');
});

it('should throw when role not found', async () => {
  mockRepo.findById.mockResolvedValue(null);
  await expect(useCase.execute({ roleId: 'x' }))
    .rejects.toThrow(RoleNotFoundException);
});
```

---

## ⚙️ GetRolesByUser

Mengambil semua role yang dimiliki oleh pengguna tertentu. Digunakan oleh Auth module saat membangun JWT payload.

```typescript
type GetRolesByUserInput = { userId: string };

async execute({ userId }: GetRolesByUserInput): Promise<RoleEntity[]> {
  // Tidak melempar error jika kosong — user valid bisa tidak punya role
  const roles = await this.roleRepository.findByUserId(userId);
  return roles;
}
```

**Catatan:** Use-case ini sengaja tidak melempar error jika user tidak memiliki role. Array kosong adalah kondisi valid — user baru yang belum diberi role apapun.

**Test:**
```typescript
it('should return empty array when user has no roles', async () => {
  mockRepo.findByUserId.mockResolvedValue([]);
  const result = await useCase.execute({ userId: 'user-1' });
  expect(result).toEqual([]);
});

it('should return roles when user has them', async () => {
  const roles = [RoleEntity.reconstitute({ id: '1', name: 'ADMIN', ... })];
  mockRepo.findByUserId.mockResolvedValue(roles);

  const result = await useCase.execute({ userId: 'user-1' });
  expect(result).toHaveLength(1);
  expect(result[0].name).toBe('ADMIN');
});
```

---

## ⚙️ ValidatePermission

Memvalidasi apakah pengguna memiliki izin (permission) tertentu berdasarkan role-role yang dimilikinya. Use-case ini adalah implementasi inti dari sistem RBAC.

```typescript
type ValidatePermissionInput = {
  userId: string;
  permissionKey: string;
};

async execute(input: ValidatePermissionInput): Promise<boolean> {
  // 1. Ambil semua role user
  const roles = await this.roleRepository.findByUserId(input.userId);

  if (roles.length === 0) return false;

  // 2. Cek apakah ada role yang memiliki permission yang dicari
  return roles.some((role) => role.hasPermission(input.permissionKey));
}
```

**Alur Validasi:**

```
ValidatePermission('user-1', 'users:delete')
       │
       ▼
findByUserId('user-1') → [ADMIN role, EDITOR role]
       │
       ▼
ADMIN.hasPermission('users:delete') → true ✓
       │
       ▼
return true
```

**Test:**
```typescript
it('should return true when user role has the permission', async () => {
  const adminRole = RoleEntity.reconstitute({
    id: '1', name: 'ADMIN',
    permissions: [new PermissionEntity('p1', 'users:delete', 'Delete users')],
    ...
  });
  mockRepo.findByUserId.mockResolvedValue([adminRole]);

  const result = await useCase.execute({
    userId: 'user-1',
    permissionKey: 'users:delete',
  });

  expect(result).toBe(true);
});

it('should return false when user has no roles', async () => {
  mockRepo.findByUserId.mockResolvedValue([]);
  const result = await useCase.execute({ userId: 'user-1', permissionKey: 'users:delete' });
  expect(result).toBe(false);
});
```

---

## Bagaimana ValidatePermission Digunakan

Use-case ini terutama dikonsumsi oleh:

1. **`RolePublicService`** → dikonsumsi oleh `PermissionsGuard` via `RoleAdapter` di Auth module
2. **Auth JWT Strategy** → untuk mengisi `permissions[]` di JWT payload saat login

```typescript
// Saat login — mengisi payload JWT
const permissions = roles.flatMap((r) => r.getPermissionKeys());
// Payload: { ..., permissions: ['users:read', 'users:write'] }

// Saat request — PermissionsGuard membaca dari JWT
// Tidak perlu hit database lagi karena sudah ada di token
```
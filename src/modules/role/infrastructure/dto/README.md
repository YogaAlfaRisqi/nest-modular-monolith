# 📋 Role — DTOs

DTO untuk validasi input pada endpoint role management.

---

## 📁 File

```
dto/
├── create-role.dto.ts    # Body untuk POST /roles
└── README.md
```

---

## 📄 create-role.dto.ts

```typescript
import {
  IsString, IsOptional, MinLength, MaxLength,
  IsArray, ValidateNested, ArrayUnique,
} from 'class-validator';
import { Type } from 'class-transformer';

class CreatePermissionDto {
  @IsString()
  @Matches(/^[a-z_]+:[a-z_]+$/, {
    message: 'Permission key must follow format: "resource:action"',
  })
  key: string;

  @IsString()
  @MinLength(3)
  @MaxLength(200)
  description: string;
}

export class CreateRoleDto {
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @ArrayUnique((p) => p.key)
  @Type(() => CreatePermissionDto)
  permissions?: CreatePermissionDto[];
}
```

**Validasi:**
- `name`: 2–50 karakter, string
- `description`: opsional, maks 255 karakter
- `permissions`: opsional, array unik, masing-masing mengikuti format `resource:action`

**Contoh Request Body:**

```json
{
  "name": "EDITOR",
  "description": "Can read and write content",
  "permissions": [
    { "key": "users:read", "description": "Read user data" },
    { "key": "tasks:write", "description": "Create and update tasks" }
  ]
}
```
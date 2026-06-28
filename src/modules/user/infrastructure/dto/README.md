# 📋 User — DTOs (Data Transfer Objects)

DTO mendefinisikan **skema dan validasi** untuk data yang masuk melalui HTTP request body. Menggunakan `class-validator` dan `class-transformer` yang diaktifkan oleh `ValidationPipe` global.

---

## 📁 File

```
dto/
├── create-user.dto.ts    # Body untuk POST /users
├── update-user.dto.ts    # Body untuk PATCH /users/:id
├── assign-role.dto.ts    # Body untuk POST /users/:id/roles
└── README.md
```

---

## 📄 create-user.dto.ts

```typescript
import { IsEmail, IsString, MinLength, MaxLength, Matches } from 'class-validator';

export class CreateUserDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
  })
  password: string;
}
```

**Validasi:**
- `name`: string, 2–100 karakter
- `email`: format email valid
- `password`: min 8 karakter, harus mengandung huruf besar, huruf kecil, dan angka

---

## 📄 update-user.dto.ts

```typescript
import { IsEmail, IsString, MinLength, MaxLength, IsOptional } from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsEmail()
  email?: string;
}
```

**Validasi:**
- Semua field opsional — hanya field yang dikirim yang diperbarui
- Minimal satu field harus dikirim (validasi ini bisa ditambahkan di use-case)
- Validasi format sama dengan `create-user.dto.ts`

---

## 📄 assign-role.dto.ts

```typescript
import { IsUUID } from 'class-validator';

export class AssignRoleDto {
  @IsUUID('4')
  roleId: string;
}
```

**Validasi:**
- `roleId`: harus UUID v4 yang valid

---

## 🔧 Mengaktifkan ValidationPipe

`ValidationPipe` harus didaftarkan secara global agar DTO bekerja:

```typescript
// main.ts
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,          // Hapus field yang tidak ada di DTO
    forbidNonWhitelisted: true, // Error jika ada field tak dikenal
    transform: true,          // Auto-transform ke tipe TypeScript
    transformOptions: {
      enableImplicitConversion: true,
    },
  }));

  await app.listen(3000);
}
```

---

## Contoh Response Validasi Gagal

Jika `CreateUserDto` tidak valid:

```json
{
  "statusCode": 400,
  "message": [
    "email must be an email",
    "password must contain at least one uppercase letter, one lowercase letter, and one number"
  ],
  "error": "Bad Request"
}
```
# NestJS Modular Monolith Boilerplate

> Architecture-first boilerplate untuk membangun backend enterprise dengan **Modular Monolith**, **DDD Lite**, **Clean Architecture**, dan **Role-Based Access Control (RBAC)**.

Boilerplate ini **bukan aplikasi**. Ini adalah implementasi arsitektur yang siap dijadikan template untuk project backend apapun. Fokus utamanya adalah module boundary yang kuat, bukan kelengkapan fitur.

---
## Daftar Isi

1. [Filosofi](#filosofi)
2. [Tech Stack](#tech-stack)
3. [Arsitektur](#arsitektur)
4. [Module yang Tersedia](#module-yang-tersedia)
5. [Dependency Diagram](#dependency-diagram)
6. [Folder Structure](#folder-structure)
7. [Access Control (RBAC)](#access-control-rbac)
8. [Cara Menjalankan](#cara-menjalankan)
9. [Dependency Cruiser](#dependency-cruiser)
10. [Checklist Module Independence](#checklist-module-independence)
11. [Cara Menambah Module Baru](#cara-menambah-module-baru)

---

## Filosofi

Modular Monolith bukan soal folder structure — ini soal disiplin terhadap boundary.

Setiap module dalam boilerplate ini dirancang seolah-olah ia adalah microservice yang *kebetulan* berjalan dalam proses yang sama:

- Module **tidak boleh** mengimpor internal module lain secara langsung (entity, repository, use case).
- Satu-satunya pintu komunikasi antar module adalah **Public Service**.
- Module yang membutuhkan module lain **wajib** menggunakan **Adapter**.
- Domain layer adalah kode murni — tidak tahu NestJS, tidak tahu Prisma, tidak tahu HTTP.

> **Aturan sederhana:** jika kamu bisa menghapus satu folder module dan module lain tidak "sadar" ada yang hilang — kecuali lewat Public Service-nya — maka boundary-mu sudah benar.

---

## Tech Stack

| Layer | Teknologi |
|---|---|
| Framework | NestJS |
| Bahasa | TypeScript |
| ORM | Prisma |
| Database | PostgreSQL |
| Auth | JWT (access + refresh token) |
| Validasi | class-validator, class-transformer |
| Boundary Enforcement | dependency-cruiser |

---

## Arsitektur

Kombinasi pola yang digunakan:

| Pola | Status |
|---|---|
| Modular Monolith | ✔ |
| DDD Lite | ✔ |
| Clean Architecture | ✔ |
| Repository Pattern | ✔ |
| Adapter Pattern | ✔ |
| Public Service Pattern | ✔ |
| Dependency Inversion | ✔ |
| Module Boundary | ✔ |
| SOLID | ✔ |
| Event Driven | Opsional, belum diimplementasikan |
| CQRS | ❌ Sengaja tidak digunakan |

Setiap module mengikuti aliran layer yang sama:

```
Controller → Use Case → Repository Interface → Prisma Repository → PostgreSQL
```

Untuk akses lintas module:

```
Use Case → Adapter → Public Service (module lain) → Use Case (module lain) → Repository
```

---

## Module yang Tersedia

Boilerplate ini menyediakan tiga module sebagai contoh implementasi arsitektur dan sistem access control:

### `user/`
Mengelola identitas pengguna: pembuatan akun, profil, status aktif/nonaktif, dan penugasan role.

| Use Case | Deskripsi |
|---|---|
| `create-user` | Membuat user baru dengan validasi email unik |
| `get-user` | Mengambil detail user |
| `update-user` | Memperbarui nama user |
| `deactivate-user` | Menonaktifkan user |
| `assign-role` | Menugaskan role ke user |

### `role/`
Mengelola role dan permission yang menjadi dasar sistem otorisasi.

| Use Case | Deskripsi |
|---|---|
| `get-role` | Mengambil detail satu role |
| `get-roles-by-user` | Mengambil seluruh role milik user tertentu |
| `validate-permission` | Memvalidasi apakah sekumpulan role memiliki permission tertentu |

### `auth/`
Mengelola autentikasi: registrasi, login, logout, refresh token, dan validasi token. Module ini mengorkestrasi `user` dan `role` melalui Adapter untuk membentuk JWT payload yang berisi roles dan permissions.

| Use Case | Deskripsi |
|---|---|
| `register` | Mendaftarkan user baru (delegasi ke `user` module via Adapter) |
| `login` | Autentikasi kredensial dan menerbitkan access + refresh token |
| `logout` | Mengakhiri sesi aktif |
| `refresh-token` | Menerbitkan access token baru dari refresh token valid |
| `validate-token` | Memvalidasi token untuk strategi JWT |

---

## Dependency Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                         shared/                              │
│     guards · decorators · types · exceptions · prisma        │
└──────────────┬────────────────────────────────────────────────┘
               │ digunakan oleh semua module
               │
     ┌─────────┼───────────────┐
     │         │               │
     ▼         ▼               ▼
 ┌───────┐ ┌──────┐      ┌─────────────┐
 │ role  │ │ user │      │    auth     │
 │module │ │module│      │   module    │
 └───┬───┘ └──┬───┘      └──────┬──────┘
     │        │                  │
     │        │     ┌────────────┘
     │        │     │
     ▼        ▼     ▼
   [Public] [Public] [Public]
     ▲        ▲
     │        │
     └───┬────┘
         │ via Adapter
         ▼
     auth/adapters/user
     auth/adapters/role
```

**Penjelasan alur:** `auth` tidak pernah mengimpor `UserRepository` atau `RoleRepository` secara langsung. Saat `auth` butuh memverifikasi user atau mengambil permission, ia memanggil `UserAdapter` dan `RoleAdapter` miliknya sendiri, yang di baliknya memanggil `UserPublicService` dan `RolePublicService`.

---

## Folder Structure

```
src/
├── config/
│   ├── app.config.ts
│   ├── database.config.ts
│   └── README.md
│
├── shared/
│   ├── prisma/
│   │   ├── prisma.service.ts
│   │   └── README.md
│   ├── exceptions/
│   │   ├── domain-exception.filter.ts
│   │   └── README.md
│   ├── guards/
│   │   ├── jwt-auth.guard.ts
│   │   ├── roles.guard.ts
│   │   ├── permissions.guard.ts
│   │   └── README.md
│   ├── decorators/
│   │   ├── current-user.decorator.ts
│   │   ├── roles.decorator.ts
│   │   ├── permissions.decorator.ts
│   │   ├── public.decorator.ts
│   │   └── README.md
│   ├── types/
│   │   ├── jwt-payload.type.ts
│   │   ├── request-user.type.ts
│   │   └── README.md
│   └── README.md
│
└── modules/
    ├── user/
    │   ├── domain/            ← entities, repositories, errors
    │   ├── use-cases/         ← create, get, update, deactivate, assign-role
    │   ├── infrastructure/    ← controllers, repositories, dto, mappers
    │   ├── public/            ← satu-satunya API yang boleh dipakai module lain
    │   ├── adapters/          ← kosong, user tidak bergantung module lain
    │   ├── user.module.ts
    │   └── index.ts
    │
    ├── role/
    │   ├── domain/
    │   ├── use-cases/         ← get-role, get-roles-by-user, validate-permission
    │   ├── infrastructure/
    │   ├── public/
    │   ├── adapters/          ← kosong, role tidak bergantung module lain
    │   ├── role.module.ts
    │   └── index.ts
    │
    └── auth/
        ├── domain/             ← session, value-objects (token, password)
        ├── use-cases/          ← register, login, logout, refresh-token, validate-token
        ├── infrastructure/     ← controllers, repositories, strategies, dto, mappers
        ├── public/
        ├── adapters/
        │   ├── user/           ← jembatan ke User Public Service
        │   └── role/           ← jembatan ke Role Public Service
        ├── auth.module.ts
        └── index.ts
```

> Struktur folder lengkap dengan setiap file ada di repository ini. Setiap folder memiliki `README.md` sendiri yang menjelaskan Purpose, Responsibility, Allowed Dependencies, Forbidden Dependencies, Best Practice, dan Example.

---

## Access Control (RBAC)

Sistem otorisasi dibangun dengan dua tingkat granularitas:

### 1. Role-Based (kasar)
```typescript
@Roles('ADMIN', 'MANAGER')
@Get('users')
getUsers() { ... }
```

### 2. Permission-Based (granular)
```typescript
@Permissions('user:create', 'user:assign-role')
@Post('users')
createUser() { ... }
```

### Alur Validasi Akses

```
1. Request masuk dengan Authorization: Bearer <token>
2. JwtAuthGuard memvalidasi token, decode payload (roles + permissions)
3. RequestUser di-inject ke request.user
4. RolesGuard / PermissionsGuard membandingkan @Roles() / @Permissions()
   dengan request.user.roles / request.user.permissions
5. Jika cocok → lanjut ke handler
   Jika tidak  → ForbiddenException
```

### Mengapa Roles & Permissions Ada di JWT Payload?

Agar setiap request **tidak perlu** query ulang ke database untuk mengecek role/permission user. Trade-off-nya: saat role/permission user berubah, token lama tetap memuat data lama sampai expired atau di-refresh. Untuk kasus yang butuh revocation instan, gunakan `auth/domain/entities/session.entity.ts` sebagai mekanisme invalidasi sesi.

### Endpoint Publik

Endpoint yang tidak memerlukan autentikasi ditandai eksplisit:

```typescript
@Public()
@Post('login')
login() { ... }
```

---

## Cara Menjalankan

```bash
# Install dependencies
npm install

# Copy environment variable
cp .env.example .env

# Generate Prisma Client
npx prisma generate

# Jalankan migration (setelah schema Prisma dilengkapi)
npx prisma migrate dev

# Jalankan aplikasi
npm run start:dev
```

> **Catatan:** Boilerplate ini sengaja tidak menyertakan `AppModule`, Prisma schema lengkap, Docker, maupun Swagger — karena fokusnya murni pada implementasi arsitektur. Komponen tersebut perlu ditambahkan sesuai kebutuhan project.

---

## Dependency Cruiser

Boundary antar module divalidasi secara otomatis menggunakan `dependency-cruiser`.

```bash
# Validasi seluruh boundary
npx depcruise src/modules --config .dependency-cruiser.cjs

# Generate diagram visual (opsional, butuh graphviz)
npx depcruise src/modules --config .dependency-cruiser.cjs --output-type dot | dot -T svg > architecture.svg
```

Rules yang diterapkan:

| Rule | Deskripsi |
|---|---|
| `no-cross-module-import` | Module dilarang mengimpor internal module lain selain via index.ts |
| `adapters-only-import-public` | Adapter hanya boleh memanggil Public Service module lain |
| `no-nestjs-in-domain` | Domain layer tidak boleh mengimpor NestJS |
| `no-prisma-outside-infrastructure` | Prisma hanya boleh hidup di infrastructure/repositories |
| `domain-isolation` | Domain tidak boleh bergantung pada layer lain dalam module yang sama |

---

## Checklist Module Independence

Sebelum menganggap sebuah module "selesai", pastikan:

- [ ] Domain layer tidak mengimpor `@nestjs/*` atau `@prisma/client`
- [ ] Use Case hanya inject Repository Interface dan Adapter Interface (via token Symbol)
- [ ] Prisma Repository hanya hidup di `infrastructure/repositories/`
- [ ] Public Service tidak berisi business logic — hanya orkestrasi Use Case
- [ ] Adapter hanya memanggil Public Service module lain, bukan Repository/Use Case/Entity internal
- [ ] `index.ts` hanya meng-export Public Service interface dan token, bukan entity/repository internal
- [ ] Tidak ada relasi (`@relation`) Prisma antar tabel milik module berbeda
- [ ] `npx depcruise` tidak melaporkan violation

---

## Cara Menambah Module Baru

1. Duplikasi struktur folder salah satu module yang ada (`user/` paling sederhana sebagai starting point).
2. Definisikan `domain/entities`, `domain/repositories`, `domain/errors` terlebih dahulu — ini adalah inti bisnis.
3. Buat Use Case satu per satu, mulai dari operasi paling sederhana.
4. Implementasikan `infrastructure/repositories` dengan Prisma, mapping via `infrastructure/mappers`.
5. Buat `public/` interface dan implementasi — ini adalah API yang akan dipakai module lain.
6. Jika module ini membutuhkan module lain, buat folder di `adapters/<nama-module>/` dan implementasikan interface yang memanggil Public Service module tersebut.
7. Daftarkan provider di `<module>.module.ts`, export hanya token Public Service.
8. Tambahkan rule di `.dependency-cruiser.cjs` jika ada pola baru yang perlu divalidasi.
9. Lengkapi `README.md` di setiap folder baru mengikuti format: Purpose, Responsibility, Allowed Dependencies, Forbidden Dependencies, Best Practice, Example.

---

## Lisensi

Boilerplate ini bebas digunakan dan dimodifikasi sebagai template internal maupun open-source untuk project apapun.
# 🏗️ Modular Monolith — NestJS Backend Architecture

Proyek ini menerapkan pola arsitektur **Modular Monolith** menggunakan **NestJS**, **Prisma ORM**, dan prinsip-prinsip **Clean Architecture** / **Domain-Driven Design (DDD)**. Seluruh domain bisnis dikemas dalam modul-modul yang mandiri dan terisolasi, namun tetap berjalan dalam satu proses deployment.

---

## 📐 Filosofi Arsitektur

### Apa itu Modular Monolith?

**Modular Monolith** adalah pendekatan di mana aplikasi dibangun sebagai satu unit deployment tunggal, tetapi secara internal dibagi menjadi modul-modul dengan batas yang jelas (*bounded context*) — mandiri seperti microservices, tanpa kompleksitas jaringan dan distribusi.

```
┌──────────────────────────────────────────────────────────┐
│                     MONOLITH PROCESS                     │
│                                                          │
│   ┌─────────────┐  ┌─────────────┐  ┌───────────────┐   │
│   │ Module User │  │ Module Role │  │  Module Auth  │   │
│   │             │  │             │  │               │   │
│   │ domain/     │  │ domain/     │  │ domain/       │   │
│   │ use-cases/  │  │ use-cases/  │  │ use-cases/    │   │
│   │ infra/      │  │ infra/      │  │ infra/        │   │
│   │ public/  ───┼──┼──► ◄────────┼──┼── public/     │   │
│   │ adapters/   │  │ adapters/   │  │ adapters/ ────┼───┤
│   └─────────────┘  └─────────────┘  └───────────────┘   │
│                                                          │
│   ┌──────────────────────────────────────────────────┐   │
│   │                 Shared Kernel                    │   │
│   │  Guards │ Decorators │ Filters │ Types │ Prisma  │   │
│   └──────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────┘
```

### Prinsip Desain

| Prinsip | Penerapan dalam Proyek |
|---|---|
| **Dependency Inversion** | Use-case hanya bergantung pada interface repository, bukan implementasi Prisma |
| **Separation of Concerns** | Setiap layer (domain, use-case, infra) punya tanggung jawab sendiri |
| **Encapsulation** | Internal modul hanya bisa diakses lewat `public/` layer |
| **Single Responsibility** | Satu use-case = satu operasi bisnis |
| **Loose Coupling** | Komunikasi antar modul melalui adapter & public service interface |
| **High Cohesion** | Semua yang berkaitan dengan satu domain dikelompokkan dalam satu modul |

---

## 🗂️ Struktur Proyek

```
src/
├── config/                   # Konfigurasi global (app, database)
├── shared/                   # Shared Kernel lintas modul
│   ├── prisma/               # Prisma client singleton
│   ├── exceptions/           # Global exception filter
│   ├── guards/               # Auth, Roles, Permissions guard
│   ├── decorators/           # Custom parameter decorators
│   └── types/                # Shared TypeScript types
│
└── modules/
    ├── user/                 # Domain: Manajemen Pengguna
    ├── role/                 # Domain: Manajemen Peran & Izin
    └── auth/                 # Domain: Autentikasi & Sesi
```

---

## 🧩 Anatomi Standar Setiap Modul

Setiap modul mengikuti struktur berlapis yang konsisten berdasarkan Clean Architecture:

```
modules/<nama-modul>/
│
├── domain/                         ← Layer 1: DOMAIN (inti bisnis)
│   ├── entities/                   #  Objek bisnis dengan aturan domain
│   ├── repositories/               #  Interface kontrak persistensi
│   ├── errors/                     #  Domain-specific error classes
│   └── value-objects/              #  Immutable value objects (jika ada)
│
├── use-cases/                      ← Layer 2: APPLICATION (orkestrasi)
│   └── <nama-use-case>/
│       ├── <use-case>.use-case.ts  #  Logika alur bisnis
│       └── <use-case>.use-case.spec.ts
│
├── infrastructure/                 ← Layer 3: INFRASTRUCTURE (teknis)
│   ├── controllers/                #  HTTP REST endpoints
│   ├── repositories/               #  Implementasi Prisma
│   ├── dto/                        #  Validasi input (class-validator)
│   └── mappers/                    #  Konversi DB model ↔ Domain entity
│
├── public/                         ← Facade API untuk modul lain
│   ├── <modul>-public.service.interface.ts
│   └── <modul>-public.service.ts
│
├── adapters/                       ← Jembatan ke modul lain
│   └── <modul-lain>/
│       ├── <modul>.adapter.interface.ts
│       └── <modul>.adapter.ts
│
├── <modul>.module.ts               ← NestJS module definition
└── index.ts                        ← Barrel exports (public API)
```

---

## 🔄 Dependency Rule

```
HTTP Request
     │
     ▼
┌──────────────┐
│  Controller  │  (Infrastructure)  ← tahu DTO & HTTP
└──────┬───────┘
       │ memanggil
       ▼
┌──────────────┐
│   Use Case   │  (Application)     ← tahu domain, tidak tahu HTTP/DB
└──────┬───────┘
       │ bergantung pada interface
       ▼
┌──────────────┐
│  Repository  │  (Domain Interface) ← abstraksi murni
│  Interface   │
└──────┬───────┘
       │ diimplementasikan oleh
       ▼
┌──────────────┐
│    Prisma    │  (Infrastructure)  ← implementasi konkret
│  Repository  │
└──────────────┘
```

**Aturan mutlak:** Dependency hanya boleh mengarah ke dalam (dari luar ke dalam domain). Domain tidak boleh tahu apapun tentang framework, database, atau HTTP.

---

## 🔗 Komunikasi Antar Modul

```
Module Auth ingin data dari Module User:

  Auth Use Case
       │
       ▼
  IUserAdapter (interface lokal Auth)
       │
       ▼
  UserAdapter (impl, ada di auth/adapters/user/)
       │
       ▼
  IUserPublicService (interface dari user/public/)
       │
       ▼
  UserPublicService (impl, ada di user/public/)
       │
       ▼
  GetUser Use Case (internal user module)
```

**Aturan Komunikasi Antar Modul:**

```
✅ Modul boleh menggunakan PublicService modul lain via Adapter
✅ Mengimpor dari barrel export (index.ts) modul lain
❌ Mengimpor langsung ke use-case / repository internal modul lain
❌ Mengakses domain entity modul lain secara langsung
❌ Menaruh logika bisnis di Shared Kernel
```

---

## 📦 Domain Modules

| Modul | Tanggung Jawab | Use Cases |
|---|---|---|
| [**User**](src/modules/user/README.md) | Manajemen siklus hidup pengguna | CreateUser, GetUser, UpdateUser, DeactivateUser, AssignRole |
| [**Role**](src/modules/role/README.md) | Manajemen peran & validasi izin RBAC | GetRole, GetRolesByUser, ValidatePermission |
| [**Auth**](src/modules/auth/README.md) | Autentikasi, sesi, & JWT token | Register, Login, Logout, RefreshToken, ValidateToken |

---

## 🛡️ Shared Kernel

Lihat → [`src/shared/README.md`](src/shared/README.md)

---

## 🚀 Memulai Proyek

### Prasyarat
- Node.js >= 18
- PostgreSQL
- npm / yarn / pnpm

### Instalasi & Menjalankan

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env

# Jalankan migrasi database
npx prisma migrate dev

# Generate Prisma client
npx prisma generate

# Development mode
npm run start:dev

# Production build
npm run build && npm run start:prod
```

### Menjalankan Test

```bash
# Semua unit test
npm run test

# Unit test dengan watch mode
npm run test:watch

# Coverage report
npm run test:cov

# E2E test
npm run test:e2e
```

---

## 🧠 Panduan Pengembangan

### Menambahkan Use-Case Baru

1. Buat folder `modules/<modul>/use-cases/<nama-use-case>/`
2. Implementasikan class use-case yang inject repository interface via constructor
3. Buat `.spec.ts` dengan mock repository menggunakan `jest.fn()`
4. Daftarkan sebagai provider di `<modul>.module.ts`

### Menambahkan Modul Baru

1. Buat struktur folder lengkap sesuai anatomi standar
2. Definisikan entity & repository interface di `domain/`
3. Implementasikan use-cases
4. Buat Prisma repository di `infrastructure/repositories/`
5. Ekspor public API di `public/` dan `index.ts`
6. Import modul di `AppModule`

### Konvensi Penamaan

| Artefak | Konvensi | Contoh |
|---|---|---|
| Entity | `<nama>.entity.ts` | `user.entity.ts` |
| Repository Interface | `<nama>.repository.interface.ts` | `user.repository.interface.ts` |
| Use Case | `<aksi>-<nama>.use-case.ts` | `create-user.use-case.ts` |
| Controller | `<nama>.controller.ts` | `user.controller.ts` |
| DTO | `<aksi>-<nama>.dto.ts` | `create-user.dto.ts` |
| Mapper | `<nama>.mapper.ts` | `user.mapper.ts` |
| Public Service | `<nama>-public.service.ts` | `user-public.service.ts` |
| Adapter | `<nama>.adapter.ts` | `user.adapter.ts` |
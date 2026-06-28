# 🔧 Shared Kernel

Folder `shared/` adalah **Shared Kernel** — kumpulan komponen teknis lintas modul yang tidak mengandung logika bisnis domain apapun. Semua yang ada di sini bersifat infrastruktur atau utilitas yang dapat digunakan oleh seluruh modul.

---

## 📁 Struktur

```
shared/
├── prisma/               # Prisma client singleton
├── exceptions/           # Global exception filter
├── guards/               # Auth & authorization guards
├── decorators/           # Custom parameter decorators
├── types/                # Shared TypeScript types
└── README.md
```

---

## ⚠️ Aturan Penting

```
✅ Shared Kernel BOLEH berisi: guard, filter, decorator, types, utilities teknis
❌ Shared Kernel TIDAK BOLEH berisi: entity bisnis, use-case, logika domain apapun
❌ Shared Kernel TIDAK BOLEH bergantung pada modul bisnis (user, role, auth, dll)
```

Jika sebuah komponen hanya dipakai oleh satu modul, letakkan di dalam modul tersebut, bukan di sini.

---

## 📂 Sub-folder

| Folder | Deskripsi | Dokumen |
|---|---|---|
| `prisma/` | Singleton Prisma service | [README](prisma/README.md) |
| `exceptions/` | Global domain exception filter | [README](exceptions/README.md) |
| `guards/` | JWT, Roles, Permissions guard | [README](guards/README.md) |
| `decorators/` | Custom decorators (`@CurrentUser`, dll) | [README](decorators/README.md) |
| `types/` | Shared TypeScript type definitions | [README](types/README.md) |
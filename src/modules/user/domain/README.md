# 🧠 User — Domain Layer

Layer domain adalah **inti dari modul user**. Tidak memiliki ketergantungan ke framework apapun (NestJS, Prisma, Express). Berisi aturan bisnis murni yang bersifat framework-agnostic.

---

## 📁 Struktur

```
domain/
├── entities/          # UserEntity — representasi objek bisnis user
├── repositories/      # IUserRepository — kontrak abstrak persistensi
├── errors/            # Domain error yang spesifik untuk konteks user
└── README.md
```

---

## 🔑 Prinsip Domain Layer

- **Tidak bergantung** pada Prisma, NestJS, Express, atau library apapun
- **Tidak tahu** bagaimana data disimpan atau dari mana request datang
- Berisi **aturan bisnis** — validasi, invariant, dan logika yang murni milik domain
- Repository hanya **interface** — implementasinya ada di infrastructure layer

---

## 📂 Sub-folder

| Folder | Isi | Dokumen |
|---|---|---|
| `entities/` | `UserEntity` class dengan aturan domain | [entities/README.md](entities/README.md) |
| `repositories/` | `IUserRepository` interface | [repositories/README.md](repositories/README.md) |
| `errors/` | `UserNotFoundException`, dll | [errors/README.md](errors/README.md) |
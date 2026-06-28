# ⚙️ Config

Folder ini menyimpan seluruh konfigurasi global aplikasi. Setiap file konfigurasi menggunakan `registerAs` dari `@nestjs/config` untuk membuat **namespace konfigurasi** yang bertipe aman dan dapat di-inject ke seluruh modul.

---

## 📁 File

```
config/
├── app.config.ts        # Konfigurasi umum aplikasi (port, env, dll)
├── database.config.ts   # Konfigurasi koneksi database
└── README.md
```

---

## 📄 app.config.ts

Menyimpan konfigurasi umum aplikasi yang dibaca dari environment variable.

**Namespace:** `app`

```typescript
import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  port: parseInt(process.env.PORT, 10) || 3000,
  env: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET,
  jwtAccessExpiry: process.env.JWT_ACCESS_EXPIRY || '15m',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
  jwtRefreshExpiry: process.env.JWT_REFRESH_EXPIRY || '7d',
}));
```

**Environment Variables yang Dibutuhkan:**

| Variable | Wajib | Default | Deskripsi |
|---|---|---|---|
| `PORT` | Tidak | `3000` | Port HTTP server |
| `NODE_ENV` | Tidak | `development` | Mode environment |
| `JWT_SECRET` | **Ya** | — | Secret key untuk access token |
| `JWT_ACCESS_EXPIRY` | Tidak | `15m` | Masa berlaku access token |
| `JWT_REFRESH_SECRET` | **Ya** | — | Secret key untuk refresh token |
| `JWT_REFRESH_EXPIRY` | Tidak | `7d` | Masa berlaku refresh token |

**Cara menggunakan di modul:**

```typescript
import { ConfigType } from '@nestjs/config';
import appConfig from '@config/app.config';

@Injectable()
export class AuthService {
  constructor(
    @Inject(appConfig.KEY)
    private readonly config: ConfigType<typeof appConfig>,
  ) {}

  someMethod() {
    const secret = this.config.jwtSecret;
    const expiry = this.config.jwtAccessExpiry;
  }
}
```

---

## 📄 database.config.ts

Menyimpan konfigurasi koneksi database yang digunakan oleh Prisma.

**Namespace:** `database`

```typescript
import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({
  url: process.env.DATABASE_URL,
}));
```

**Environment Variables yang Dibutuhkan:**

| Variable | Wajib | Contoh | Deskripsi |
|---|---|---|---|
| `DATABASE_URL` | **Ya** | `postgresql://user:pass@localhost:5432/db` | Connection string Prisma |

**Catatan:** Prisma membaca `DATABASE_URL` secara langsung dari environment, sehingga `database.config.ts` berfungsi sebagai dokumentasi konfigurasi yang dibutuhkan dan validasi awal saat bootstrap.

---

## 🔧 Cara Mendaftarkan Config di AppModule

```typescript
import { ConfigModule } from '@nestjs/config';
import appConfig from './config/app.config';
import databaseConfig from './config/database.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig],
      envFilePath: '.env',
    }),
  ],
})
export class AppModule {}
```

Dengan `isGlobal: true`, `ConfigModule` tidak perlu diimpor ulang di setiap modul.

---

## 📋 Contoh File `.env`

```env
# Application
PORT=3000
NODE_ENV=development

# JWT
JWT_SECRET=your-super-secret-access-key
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_SECRET=your-super-secret-refresh-key
JWT_REFRESH_EXPIRY=7d

# Database
DATABASE_URL=postgresql://postgres:password@localhost:5432/modular_db
```
# 🚨 Shared — Exceptions

Menyediakan **global exception filter** yang menangkap domain error dari use-case dan mengkonversinya secara otomatis menjadi HTTP response yang tepat.

---

## 📁 File

```
exceptions/
├── domain-exception.filter.ts    # Global exception filter
└── README.md
```

---

## 📄 domain-exception.filter.ts

Filter ini menangkap semua exception yang merupakan turunan dari `DomainException` (base class error domain) dan memetakannya ke HTTP status code yang sesuai.

**Alur Kerja:**

```
Use Case melempar DomainException
         │
         ▼
  DomainExceptionFilter.catch()
         │
         ├─ Baca exception.statusCode  (misal: 404, 409, 403)
         ├─ Baca exception.message     (misal: "User not found")
         ├─ Baca exception.errorCode   (misal: "USER_NOT_FOUND")
         │
         ▼
  Response HTTP:
  {
    "statusCode": 404,
    "errorCode": "USER_NOT_FOUND",
    "message": "User not found",
    "timestamp": "2024-01-01T00:00:00.000Z",
    "path": "/api/users/abc"
  }
```

**Implementasi:**

```typescript
import {
  ExceptionFilter, Catch, ArgumentsHost,
  HttpStatus
} from '@nestjs/common';
import { Request, Response } from 'express';
import { DomainException } from '../domain-exception.base';

@Catch(DomainException)
export class DomainExceptionFilter implements ExceptionFilter {
  catch(exception: DomainException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    response.status(exception.statusCode).json({
      statusCode: exception.statusCode,
      errorCode: exception.errorCode,
      message: exception.message,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}
```

---

## 🏗️ Base Class DomainException

Semua domain error di setiap modul harus meng-extend class ini:

```typescript
// shared/exceptions/domain-exception.base.ts
export abstract class DomainException extends Error {
  abstract readonly statusCode: number;
  abstract readonly errorCode: string;

  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
  }
}
```

---

## 📋 Contoh Domain Error per Modul

```typescript
// modules/user/domain/errors/user.errors.ts
import { DomainException } from '@shared/exceptions/domain-exception.base';

export class UserNotFoundException extends DomainException {
  readonly statusCode = 404;
  readonly errorCode = 'USER_NOT_FOUND';
  constructor(id: string) {
    super(`User with id "${id}" not found`);
  }
}

export class UserAlreadyExistsException extends DomainException {
  readonly statusCode = 409;
  readonly errorCode = 'USER_ALREADY_EXISTS';
  constructor(email: string) {
    super(`User with email "${email}" already exists`);
  }
}

export class UserDeactivatedException extends DomainException {
  readonly statusCode = 403;
  readonly errorCode = 'USER_DEACTIVATED';
  constructor() {
    super('User account has been deactivated');
  }
}
```

---

## 🔧 Cara Mendaftarkan sebagai Global Filter

```typescript
// main.ts
import { NestFactory } from '@nestjs/core';
import { DomainExceptionFilter } from '@shared/exceptions/domain-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalFilters(new DomainExceptionFilter());
  await app.listen(3000);
}
```

Atau via provider di `AppModule`:

```typescript
import { APP_FILTER } from '@nestjs/core';

@Module({
  providers: [
    {
      provide: APP_FILTER,
      useClass: DomainExceptionFilter,
    },
  ],
})
export class AppModule {}
```
# 🚀 NestForge – Enterprise NestJS Boilerplate

**NestForge** is a modern, production-ready NestJS boilerplate built from scratch to accelerate backend development while following real-world engineering practices.

Designed as a reusable foundation for:

* ERP Systems
* POS Applications
* Inventory Management
* SaaS Platforms
* Internal Business Tools
* Enterprise APIs

This project focuses on clean architecture, security, maintainability, and scalability.
---

## 🎯 Goals

Most NestJS projects repeatedly implement the same foundation:

* Authentication
* Authorization
* Database setup
* Validation
* Logging
* API documentation

NestForge solves that by providing a solid starting point so developers can focus on business logic instead of rebuilding infrastructure.

---

## ✨ Features

### 🔐 Authentication & Security

* JWT Access Token Authentication
* Refresh Token Rotation
* Password Hashing with bcrypt
* Email Verification
* Forgot Password & Reset Password
* Session Management
* Rate Limiting

### 🛡 Authorization

* Role-Based Access Control (RBAC)
* Permission-Based Authorization
* Custom Guards
* Custom Decorators

### 🗄 Database

* PostgreSQL
* Prisma ORM
* Database Migrations
* Seed Support

### 📘 API Documentation

* Swagger/OpenAPI
* Request Validation
* Standardized API Responses

### 🏗 Architecture

* Modular Monolith
* DDD-lite Structure
* Service Layer Pattern
* Repository Pattern
* Clean Separation of Concerns

### ⚙ Developer Experience

* TypeScript
* ESLint
* Prettier
* Husky
* Conventional Commits

### 🐳 DevOps

* Docker
* Docker Compose
* Environment Configuration
* GitHub Actions CI

---

## 📂 Project Structure

```text
src
│
├── common
│   ├── decorators
│   ├── filters
│   ├── guards
│   ├── interceptors
│   └── utils
│
├── config
│
├── prisma
│
├── modules
│   ├── auth
│   ├── users
│   ├── roles
│   └── permissions
│
├── shared
│
└── app.module.ts
```

---

## 🚀 Quick Start

### Clone Repository

```bash
git clone https://github.com/your-username/nestforge.git

cd nestforge
```

### Install Dependencies

```bash
pnpm install
```

### Environment Setup

```bash
cp .env.example .env
```

Configure:

```env
DATABASE_URL=
JWT_SECRET=
JWT_REFRESH_SECRET=
PORT=3000
```

### Start PostgreSQL

```bash
docker compose up -d
```

### Run Database Migration

```bash
pnpm prisma migrate dev
```

### Start Development Server

```bash
pnpm run start:dev
```

---

## 📚 Roadmap

### v0.1.0

* NestJS Base Project
* Configuration Module
* Prisma Setup

### v0.2.0

* JWT Authentication
* User Registration
* User Login

### v0.3.0

* Refresh Token Rotation
* Session Management

### v0.4.0

* RBAC
* Permissions

### v0.5.0

* Email Verification
* Forgot Password

### v0.6.0

* Swagger Documentation

### v0.7.0

* Docker Support

### v0.8.0

* Testing

### v0.9.0

* CI/CD

### v1.0.0

* Production Ready Release

---

## 🧪 Commit Convention

This project follows Conventional Commits.

Examples:

```bash
feat(auth): implement refresh token rotation

feat(users): create user module

fix(auth): validate expired refresh token

refactor(prisma): extract prisma service

docs(readme): update installation guide
```

---

## 📄 License

This project is licensed under the MIT License.

Feel free to use it in personal, educational, or commercial projects.

---

## ⭐ Support

If this project helps you:

* Star the repository
* Fork it
* Contribute improvements
* Share feedback

Happy Building 🚀

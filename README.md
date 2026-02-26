# Complif - Portal de Onboarding de Empresas

## Requisitos
- Docker y Docker Compose (v2.x)
- Node.js 20+ (solo si corrés sin Docker)

## Setup rápido (Docker)

```bash
cp .env.example .env
docker compose up --build
```

Esto levanta:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Swagger: http://localhost:3001/api/docs
- MinIO console: http://localhost:9001
- CUIT Validator: http://localhost:3002

## Credenciales por defecto (seed)
- Admin: admin@complif.com / admin123
- Viewer: viewer@complif.com / viewer123

## Setup manual (sin Docker)

```bash
# 1. Levantar solo la DB y MinIO
docker compose up postgres minio minio-init cuit-validator -d

# 2. Backend
cd backend
cp ../.env.example .env
npm install
npm run migration:run
npm run seed
npm run start:dev

# 3. Frontend (nueva terminal)
cd frontend
npm install
npm run dev
```

## Comandos útiles

```bash
# Migrations
npm run migration:run      # Aplicar migraciones
npm run migration:revert   # Revertir última migración
npm run migration:generate -- src/database/migrations/NombreMigracion  # Generar nueva

# Tests
npm run test              # Unit tests
npm run test:cov          # Con coverage

# Seed
npm run seed              # Poblar con datos de ejemplo
```

## Variables de entorno
Ver `.env.example` para descripción completa de cada variable.

## Arquitectura
Ver `AGENTS.md` para documentación técnica detallada.
```

---

## AGENTS.md

```markdown
# AGENTS.md — Guía de arquitectura para AI Agents

## Estructura del proyecto

Este es un monorepo con 3 servicios:
- `frontend/` — Next.js 14 con App Router
- `backend/` — NestJS API REST + WebSockets
- `cuit-validator/` — Microservicio Express de validación de IDs fiscales

## Backend (NestJS)

### Módulos principales
- `auth/` — JWT auth, roles (admin/viewer), refresh tokens
- `businesses/` — CRUD de empresas, cambio de estados, risk score
- `documents/` — Upload a S3/MinIO, presigned URLs
- `risk/` — Cálculo de risk score (país + industria + documentación)
- `notifications/` — WebSocket gateway (Socket.io) para notificaciones real-time
- `signatures/` — Módulo de firma electrónica (Parte 1 del challenge)

### Convenciones
- Cada módulo tiene: `*.module.ts`, `*.service.ts`, `*.controller.ts`, `entities/`, `dto/`
- Guards: `JwtAuthGuard` + `RolesGuard` en todos los controllers
- El decorador `@Roles('admin')` o `@Roles('admin', 'viewer')` controla acceso
- DTOs usan `class-validator` para validación

### Flujo de creación de empresa
1. `POST /businesses` con datos básicos
2. Se llama al microservicio CUIT validator
3. Se calcula risk score
4. Si score > 70 → status = `in_review`; si no → `pending`
5. Se registra en `status_history`
6. Se emite evento WebSocket

## Frontend (Next.js)

### Rutas
- `/login` — Autenticación
- `/businesses` — Dashboard con lista y filtros
- `/businesses/new` — Formulario de alta
- `/businesses/[id]` — Detalle con timeline y documentos

### Estado global
- `zustand` para auth (token, usuario)
- `@tanstack/react-query` para data fetching y cache
- WebSocket via `socket.io-client` en hook `useNotifications`

## Base de datos

### Tablas principales
- `users` — Autenticación y roles
- `businesses` — Empresas con risk score y estado
- `documents` — Referencias a archivos en S3
- `status_history` — Trazabilidad de cambios de estado
- `refresh_tokens` — Para invalidar tokens en logout

Ver `02_DATABASE.md` para el schema completo.

# AGENTS.md — Guía de arquitectura para AI Agents

Este documento explica la estructura del proyecto para que un agente de IA
pueda navegar el código, entender las convenciones y hacer modificaciones
con contexto suficiente.

---

## Repositorio

Monorepo con 4 carpetas principales:

| Carpeta | Tecnología | Puerto | Descripción |
|---------|-----------|--------|-------------|
| `frontend/` | Next.js 14 (App Router) | 3000 | Portal de usuario |
| `backend/` | NestJS | 3001 | API REST + WebSockets |
| `cuit-validator/` | Node.js + Express | 3002 | Microservicio de validación |
| `infrastructure/` | Terraform | — | IaC para AWS |

---

## Backend (NestJS) — Mapa de módulos

```
src/
├── app.module.ts          ← Módulo raíz. Registra TypeORM, ConfigModule y todos los módulos
├── main.ts                ← Bootstrap: Swagger, pipes, CORS, filtros globales
│
├── auth/                  ← JWT auth + roles
│   ├── auth.module.ts
│   ├── auth.service.ts    ← login(), logout(), refresh()
│   ├── auth.controller.ts ← POST /auth/login, /auth/logout, /auth/refresh, GET /auth/me
│   ├── strategies/jwt.strategy.ts   ← Valida Bearer token en cada request
│   ├── guards/
│   │   ├── jwt-auth.guard.ts        ← Aplica en todos los controllers
│   │   └── roles.guard.ts           ← Verifica @Roles() decorator
│   ├── decorators/
│   │   ├── roles.decorator.ts       ← @Roles('admin') o @Roles('admin', 'viewer')
│   │   └── current-user.decorator.ts ← @CurrentUser() → { id, email, role }
│   └── entities/user.entity.ts
│
├── businesses/            ← CRUD de empresas + estados + risk score
│   ├── businesses.service.ts
│   │   ├── create()         ← Valida CUIT → calcula risk → guarda → notifica
│   │   ├── findAll()        ← Con filtros: name, status, country + paginación
│   │   ├── findOne()        ← Con documents y statusHistory
│   │   ├── updateStatus()   ← Cambia estado → guarda history → notifica WS
│   │   └── recalculateRisk() ← Recalcula y actualiza riskScore + riskDetails
│   ├── businesses.controller.ts
│   └── entities/
│       ├── business.entity.ts       ← Tabla businesses
│       └── status-history.entity.ts ← Tabla status_history
│
├── documents/             ← Upload/download de documentos (S3/MinIO)
│   ├── documents.service.ts
│   │   ├── upload()         ← Sube a S3, guarda en DB, recalcula risk
│   │   ├── findAll()        ← Lista docs de una empresa
│   │   ├── getPresignedUrl() ← URL firmada para preview/download
│   │   └── remove()         ← Borra de S3 y DB, recalcula risk
│   └── documents.controller.ts
│       ├── POST /businesses/:id/documents    ← multipart/form-data
│       ├── GET  /businesses/:id/documents
│       ├── GET  /documents/:id/presigned-url
│       └── DELETE /documents/:id
│
├── risk/                  ← Lógica de risk score (sin DB, puro cálculo)
│   └── risk.service.ts
│       └── calculate(business) → { score: number, details: RiskDetails }
│           ├── +40 pts si country ∈ HIGH_RISK_COUNTRIES
│           ├── +30 pts si industry ∈ HIGH_RISK_INDUSTRIES
│           └── +20 pts por cada documento faltante (máx +60)
│
├── notifications/         ← WebSockets (Socket.io)
│   ├── notifications.gateway.ts  ← @WebSocketGateway — emite eventos
│   └── notifications.service.ts  ← Wrapper que usan otros módulos
│       └── notifyStatusChange(id, from, to, name)
│
├── cuit-validator/        ← HTTP client al microservicio de validación
│   └── cuit-validator.service.ts
│       └── validate(taxId, type) → { valid, formatted?, error? }
│           Fail-open: si el microservicio no responde, retorna valid: true
│
├── signatures/            ← Módulo de firma electrónica (Parte 1)
│   └── (ver 01_DATA_MODEL.md para el detalle completo)
│
└── database/
    ├── data-source.ts     ← AppDataSource para CLI de TypeORM
    ├── migrations/        ← Archivos de migración numerados por timestamp
    └── seeds/             ← Seed de 20 empresas + 2 usuarios
```

## Frontend (Next.js) — Mapa de rutas y componentes

```
src/
├── app/
│   ├── (auth)/login/page.tsx          ← Login con zod + react-hook-form
│   ├── (dashboard)/
│   │   ├── layout.tsx                 ← Sidebar + WebSocket hook global
│   │   └── businesses/
│   │       ├── page.tsx               ← Lista con filtros y paginación
│   │       ├── new/page.tsx           ← Formulario de alta con upload
│   │       └── [id]/page.tsx          ← Detalle: timeline + docs + risk
│   └── layout.tsx                     ← Root: QueryProvider
│
├── lib/
│   ├── api/client.ts      ← Axios con interceptors (token + refresh automático)
│   ├── hooks/
│   │   ├── useAuth.ts           ← login(), logout(), verificación de sesión
│   │   ├── useBusinesses.ts     ← React Query: useBusinesses, useBusiness, mutations
│   │   └── useNotifications.ts  ← Socket.io: escucha business:statusChange
│   └── store/auth.store.ts ← Zustand: { user, accessToken, setAuth, clearAuth }
│
└── middleware.ts           ← Protege rutas: sin cookie access_token → /login
```

## Convenciones del proyecto

### Backend
- Cada módulo tiene exactamente: `*.module.ts`, `*.service.ts`, `*.controller.ts`, `entities/`, `dto/`
- Todos los controllers tienen `@UseGuards(JwtAuthGuard, RolesGuard)` a nivel de clase
- Los DTOs usan `class-validator` para validación y `@ApiProperty` para Swagger
- Los errores se lanzan con `throw new NotFoundException()`, `BadRequestException()`, etc.
- El `RiskService` no tiene acceso a DB — recibe la entidad `Business` con sus documentos ya cargados

### Frontend
- Todo lo que sea data fetching usa React Query (`useQuery` / `useMutation`)
- El estado de auth vive en Zustand (`useAuthStore`)
- Los formularios usan `react-hook-form` + `zod`
- Para verificar si el usuario es admin: `const { isAdmin } = useAuth()` → `isAdmin()`

## Variables de entorno críticas

Ver `.env.example` en la raíz del proyecto. Las más importantes:

| Variable | Dónde se usa |
|----------|-------------|
| `DATABASE_URL` | Backend → TypeORM |
| `JWT_SECRET` | Backend → firmar access tokens |
| `JWT_REFRESH_SECRET` | Backend → firmar refresh tokens |
| `AWS_ENDPOINT` | Backend → MinIO en local, vacío en producción |
| `CUIT_VALIDATOR_URL` | Backend → URL del microservicio |
| `NEXT_PUBLIC_API_URL` | Frontend → base URL de la API |
| `NEXT_PUBLIC_WS_URL` | Frontend → WebSocket URL |

## Cómo agregar un nuevo endpoint

1. Crear el DTO en `backend/src/<módulo>/dto/`
2. Agregar el método en `<módulo>.service.ts`
3. Agregar la ruta en `<módulo>.controller.ts` con `@Roles()` apropiado
4. NestJS auto-registra en Swagger gracias a `@ApiOperation` y `@ApiProperty`
5. Agregar el caso en `postman_collection.json`

## Cómo agregar una migración

```bash
cd backend
npm run migration:generate -- src/database/migrations/NombreDescriptivo
# Revisar el archivo generado antes de aplicar
npm run migration:run
```

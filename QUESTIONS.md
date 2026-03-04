# QUESTIONS.md — Decisiones y Supuestos

Este archivo documenta todas las decisiones de diseño tomadas durante el desarrollo, con su justificación.

---

## Decisiones de arquitectura

### Q1: ¿Monorepo o repos separados?
**Decisión**: Monorepo con carpetas separadas (`frontend/`, `backend/`, `cuit-validator/`, `infrastructure/`).  
**Justificación**: Para un challenge de esta escala, el monorepo simplifica el setup local con Docker Compose, facilita la revisión del código y evita complejidad de versionado entre servicios interdependientes. En producción real con equipos grandes, podría justificarse separarlo.

### Q2: ¿Cómo manejar el storage de documentos en local?
**Decisión**: MinIO como reemplazo de S3 en desarrollo local.  
**Justificación**: MinIO es 100% compatible con la API de AWS S3. El backend usa el mismo `@aws-sdk/client-s3`; solo cambia la variable `AWS_ENDPOINT`. En producción, se elimina `AWS_ENDPOINT` y apunta a S3 real sin modificar código.

### Q3: ¿Upload de documentos en la misma request que crear empresa o separado?
**Decisión**: Soportar ambos. Al crear empresa se pueden adjuntar documentos opcionales (multipart/form-data). También existe el endpoint `POST /businesses/:id/documents` para subir documentos después.  
**Justificación**: El challenge requiere el endpoint separado. Pero para mejor UX en el formulario, tiene sentido poder subir todo junto en un paso.

### Q4: ¿Qué países se consideran "alto riesgo"?
**Decisión**: Países sin convenios fiscales con Argentina: `IR` (Irán), `KP` (Corea del Norte), `MM` (Myanmar), `SY` (Siria), `CU` (Cuba), `AF` (Afganistán), `LY` (Libia), `SD` (Sudán), `SS` (Sudán del Sur).  
**Justificación**: Basado en listas públicas de países con restricciones de FATF/GAFI y sin convenios de doble imposición con Argentina. En producción, esta lista debería venir de una configuración dinámica o API externa (ej: FATF API).

### Q5: ¿Cómo distribuir los puntos del risk score?
**Decisión**: País de alto riesgo: +40 pts. Industria de alto riesgo: +30 pts. Documento faltante: +20 pts c/u (máx 60 pts).  
**Justificación**: Con 3 documentos requeridos, el máximo posible sin documentación y con país+industria de riesgo sería 40+30+60=130, cappado en 100. Esta distribución garantiza que país de alto riesgo solo no supera el umbral de 70 (necesita al menos industria de riesgo o docs incompletos), lo cual parece razonable.

### Q6: ¿Fail-open o fail-closed en el microservicio CUIT validator?
**Decisión**: Fail-open — si el microservicio no responde, se acepta el tax ID sin validar.  
**Justificación**: En una plataforma de onboarding, bloquear la creación de empresas por un timeout de microservicio interno sería demasiado disruptivo. Se loguea el fallo para revisión posterior. En producción, se podría agregar un circuit breaker.

### Q7: ¿Cómo implementar el cambio de estado de pending → in_review automáticamente?
**Decisión**: Al crear la empresa, si el risk score > 70, el estado inicial es `in_review` en lugar de `pending`.  
**Justificación**: Esto automatiza la revisión manual requerida por el challenge. El `status_history` registra este cambio con nota "Risk score: XX".

### Q8: ¿Refresh tokens en cookie o localStorage?
**Decisión**: Refresh token en cookie HttpOnly; access token devuelto en el body de la respuesta y almacenado en memoria (zustand) en el frontend.  
**Justificación**: Las cookies HttpOnly no son accesibles desde JavaScript, protegiéndolas de XSS. El access token en memoria (no localStorage/sessionStorage) evita persistencia innecesaria dado su corta vida (15 min).

### Q9: ¿TypeORM o Prisma?
**Decisión**: TypeORM.  
**Justificación**: El challenge menciona NestJS, y TypeORM es el ORM más integrado con NestJS (`@nestjs/typeorm`). Prisma sería igualmente válido pero requiere una capa adicional de adaptación.

### Q10: ¿Cómo manejar las COMBINATIONS en el módulo de firma (Parte 1)?
**Decisión**: Las combinatorias se calculan y persisten **al momento de crear la SIGNATURE_REQUEST** (eager calculation).  
**Justificación**: Las reglas de firma (RULES) no cambian frecuentemente. Calcular eager permite una consulta simple para ver el estado actual de cada combinatoria, y hace la trazabilidad más explícita. El trade-off es storage adicional, pero con pocas opciones por regla esto es despreciable.

### Q11: ¿Cómo manejar las RULES en el módulo de firma (Parte 1)?
**Decisión**: Las reglas de firma se almacenan en la tabla `rules` y se asocian a los esquemas de firma.
**Justificación**: Las reglas de firma son a libre eleccion de cada usuario. Permitiendo que el abanico de opciones sea mayor.  

---

## Supuestos

- **Un usuario puede ser solo admin o viewer** (no roles compuestos). En produccion se podrian implementar roles compuestos u otras herramientas para control de acceso.
- **Los documentos no se validan en contenido** (solo tipo de archivo y tamaño). En producción se podría integrar un servicio de extracción de datos con OCR.
- **El risk score no considera el historial de estados previos** de la empresa (solo el estado actual de documentación e información básica).
- **Las notificaciones WebSocket no requieren autenticación** para simplificar. En producción, el socket debería validar el JWT en el handshake.
- **El seed crea usuarios con contraseñas simples** (`admin123`, `viewer123`) — solo para entorno de desarrollo/demo.
- **No se implementa rate limiting en endpoints autenticados** (solo se menciona en la guía para endpoints públicos como `/auth/login`).
- **El CUIT validator soporta CUIT argentino y RFC mexicano**. Para otros países devuelve válido por defecto (pass-through).

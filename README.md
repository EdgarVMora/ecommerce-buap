# E-commerce BUAP — MVP Iteración 1

Plataforma de comercio electrónico desarrollada como proyecto final de la asignatura **Ingeniería de Software** (NRC 48148) de la **Facultad de Ciencias de la Computación, BUAP**, Primavera 2026.

Integrantes: Tototzintle de la Luz Emiliano · Vázquez Mora Edgar.

## Stack

Vite · React 19 (componentes funcionales + Hooks) · Tailwind CSS 4 · React Router · React Context API · Supabase (PostgreSQL + Auth + RLS) · Vitest + React Testing Library.

Pasarela de pagos: **solo mock/stub** en este MVP (sin pagos reales, sin Edge Functions, sin despliegue en esta iteración).

## Arquitectura

MVC con dependencia estricta **Vista → Controlador → Modelo**:

```
src/
├── pages/          # Vista: pantallas
├── components/     # Vista: UI reutilizable
├── context/        # Controlador: AuthContext, CartContext
├── hooks/          # Controlador: useCart, useCheckout, useCatalog
├── services/       # Modelo: único punto de acceso a Supabase
│   └── payments/   # PaymentGateway + MockGateway
├── lib/            # supabaseClient
└── tests/          # Vitest + RTL
```

El detalle metodológico, requerimientos, casos de uso y decisiones de stack están en `docs/`. **Esos documentos son la autoridad del proyecto**; `CLAUDE.md` es la versión condensada para asistentes y onboarding rápido.

## Configuración

1. Clonar el repo e instalar dependencias:
   ```bash
   npm install
   ```
2. Crear `.env` en la raíz tomando como base `.env.example`:
   ```
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```
3. Cargar el esquema en Supabase (Dashboard → SQL Editor → pegar `supabase/esquema_inicial.sql` → Run).

## Comandos

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo (Vite) |
| `npm run build` | Build de producción |
| `npm run test` | Pruebas en modo watch (Vitest) |
| `npm run test:run` | Pruebas en una sola corrida |
| `npm run lint` | ESLint |

## Documentación

- `docs/CONTEXTO_PROYECTO_Entrega3.md` — Contexto, requerimientos y trazabilidad (Entregas 1 y 2).
- `docs/DECISIONES_STACK_Y_ARQUITECTURA.md` — Stack, MVC, modelo de datos, decisión de pagos.
- `docs/wireframes.md` — Pantallas y variantes elegidas.
- `docs/wireframes/` — Wireframes originales en PDF.

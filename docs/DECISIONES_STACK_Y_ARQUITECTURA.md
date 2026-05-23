# Decisiones de Stack y Arquitectura de Implementación — Entrega 3

> **Propósito.** Este documento fija de forma vinculante el stack tecnológico, la arquitectura y las convenciones de código del proyecto, para que cualquier asistente (incluido Claude Code) trabaje con reglas estables y no improvise decisiones de diseño. Es complementario al *Documento de Contexto Maestro*; ante cualquier duda de implementación, este archivo es la autoridad sobre el "cómo" técnico, y el documento maestro lo es sobre el "qué" funcional.
>
> **Alcance metodológico.** La implementación corresponde al **modelo de implementación de Jacobson (Cap. 10)**: las clases de análisis del diagrama de la Entrega 2 se materializan como **componentes** (ficheros de código) organizados en **subsistemas de implementación** (carpetas), donde cada componente proporciona las mismas interfaces que la clase que implementa.

---

## 1. Stack tecnológico oficial

Este es el stack único y definitivo para la Iteración 1 (MVP). No se introducen tecnologías fuera de esta lista sin documentarlo aquí primero.

| Capa | Tecnología | Rol en el sistema | Requerimiento que cubre |
|---|---|---|---|
| Build / dev server | **Vite** | Entorno de desarrollo y empaquetado | RNF-PRO-01 (rendimiento de carga) |
| UI / Vista | **React** (componentes funcionales + Hooks) | Pantallas y componentes de los wireframes | RU-02, RU-03, RU-04, RNF-PRO-04 |
| Estilos | **Tailwind CSS** | Identidad visual mobile-first (375px) | RNF-PRO-04 |
| Ruteo | **React Router** | Navegación entre pantallas | RNF-PRO-04 (flujo ≤ 4 pasos) |
| Estado global | **React Context API** | Sesión y carrito en cliente | RU-01, RU-03 |
| Backend / datos | **Supabase** (PostgreSQL) | Persistencia de productos y pedidos | RU-02, RU-05, RU-06 |
| Autenticación | **Supabase Auth** | Registro e inicio de sesión | RU-01, **RNF-EXT-02** (hashing bcrypt nativo de Supabase) |
| Autorización | **Row Level Security (RLS)** de Supabase | Acceso restringido al panel de administración y a datos por usuario | RU-05 |
| Pasarela de pagos | **Mock Gateway** (stub propio) | Simula aprobación/rechazo de cobro en el MVP | RU-04, **RNF-EXT-01** |
| Pruebas | **Vitest + React Testing Library** | Pruebas unitarias y de componentes | Entregable de pruebas (Entrega 3.3) |
| Validación de formularios | **React Hook Form + Zod** *(opcional)* | Validación de registro/login/checkout | CU-1 E1 (datos inválidos) |
| Versionado | **Git + GitHub** | Control de versiones | **RNF-ORG-01** |

**Lenguaje:** JavaScript con JSX (`.jsx`). Se prioriza la simplicidad para el MVP; TypeScript queda como mejora opcional documentable, no obligatoria.

---

## 2. Arquitectura: cumplimiento de MVC (RNF-ORG-01)

React + Supabase no es MVC clásico, pero se honra el espíritu del patrón mediante una separación estricta de responsabilidades. **Esta es la interpretación oficial de MVC del proyecto** y debe respetarse en todo el código:

| Rol MVC | Capa en el código | Responsabilidad | Regla dura |
|---|---|---|---|
| **Modelo** | `services/` + esquema Supabase | Acceso a datos y reglas de dominio (las clases de análisis: Producto, Carrito, Pedido…) | Ningún componente de Vista accede directo a Supabase; siempre pasa por un *service* |
| **Vista** | `components/` y `pages/` | Presentación pura de la UI | Sin lógica de negocio ni llamadas a datos dentro de los componentes |
| **Controlador** | `context/` y `hooks/` | Orquestación de los casos de uso entre Vista y Modelo | La lógica de cada caso de uso vive aquí, no en la Vista |

Regla de oro de dependencias: **Vista → Controlador → Modelo**. Nunca a la inversa, nunca saltándose capas.

---

## 3. Subsistemas de implementación (modelo de Jacobson, Cap. 10)

La estructura de carpetas **es** el modelo de implementación. Cada subsistema traza a una o más clases de análisis y a una característica del MVP.

```
ecommerce-buap/
├── src/
│   ├── pages/                  # Vista: pantallas de los wireframes
│   ├── components/             # Vista: UI reutilizable (cards, botones, layout)
│   ├── context/                # Controlador: AuthContext, CartContext
│   ├── hooks/                  # Controlador: useCart, useCheckout, useCatalog…
│   ├── services/               # Modelo: lógica de dominio + acceso a datos
│   │   ├── productoService.js
│   │   ├── pedidoService.js
│   │   └── payments/           # Subsistema PasarelaPago
│   │       ├── PaymentGateway.js   # interfaz («interface» del diagrama)
│   │       └── MockGateway.js      # stub que implementa la interfaz
│   ├── lib/                    # supabaseClient, configuración, constantes
│   └── tests/                  # Pruebas unitarias (Vitest)
├── supabase/                   # Migraciones / esquema SQL
└── (config de raíz)
```

### Trazabilidad subsistema → clase de análisis → característica

| Subsistema (carpeta/módulo) | Clase(s) de análisis | Característica | CU |
|---|---|---|---|
| `context/AuthContext` + `services` (perfiles) | Usuario, Cliente, Administrador | 1. Autenticación | CU-1 |
| `pages` (catálogo/detalle) + `services/productoService` | Producto | 2. Catálogo | CU-2 |
| `context/CartContext` + `hooks/useCart` | Carrito, ItemCarrito | 3. Carrito | CU-2 (A1) |
| `hooks/useCheckout` + `services/pedidoService` + `services/payments` | Pedido, DetallePedido, PasarelaPago | 4. Pagos | CU-3 |
| `pages` (admin) + `services/productoService` | Administrador, Producto | 5. Panel admin | — |
| `pages` (admin/órdenes) + `services/pedidoService` | Administrador, Pedido | 6. Órdenes admin | — |

---

## 4. Modelo de datos (Supabase / PostgreSQL)

Las clases que requieren persistencia se traducen a estas tablas. Las clases que no persisten en el MVP (Carrito, ItemCarrito) viven como estado de cliente.

| Tabla | Traza a | Campos clave | Notas |
|---|---|---|---|
| `perfiles` | Usuario / Cliente / Administrador | `id` (FK a `auth.users`), `nombre`, `rol` (`'cliente'`/`'admin'`) | Extiende la tabla de Supabase Auth; el `rol` gobierna el acceso al panel admin vía RLS |
| `productos` | Producto | `id`, `nombre`, `descripcion`, `precio`, `stock`, `imagen_url`, `activo` | CRUD del Administrador (RU-05) |
| `pedidos` | Pedido | `id`, `id_usuario` (FK), `estado` (`'pagada'`/`'pendiente'`/`'rechazada'`), `total`, `numero_confirmacion`, `created_at` | RU-04, RU-06 |
| `detalle_pedido` | DetallePedido | `id`, `id_pedido` (FK), `id_producto` (FK), `nombre_producto`, `precio_unitario`, `cantidad`, `subtotal` | **Snapshot inmutable**: copia nombre y precio al momento de la compra → integridad histórica (RNF-PRO-03) |

**Carrito / ItemCarrito** → no se persisten en BD en el MVP. Viven en `CartContext` y se respaldan en `localStorage` para sobrevivir recargas (cumple de forma simple la "sesión persistente" de la Característica 1). *Ruta de evolución documentada:* migrar a una tabla `carritos` en Supabase si se requiere persistencia entre dispositivos.

---

## 5. Decisión sobre pagos (mantener simple para el MVP)

El sistema de pagos se mantiene **deliberadamente simple** en esta iteración, pero arquitectónicamente preparado para conectar un proveedor real sin reescribir el dominio.

- **Interfaz `PaymentGateway`** (en `services/payments/`): define el contrato `procesarPago(token, total, idUsuario) → { numeroConfirmacion, estadoTransaccion }`, espejo de la `«interface» PasarelaPago` y de la especificación estructurada `Procesar_Pago_Checkout`.
- **`MockGateway`** es la única implementación en el MVP. Simula la respuesta de la pasarela (aprobado/rechazado, con un caso de prueba que fuerza el rechazo para cubrir la excepción **E1 — Pago rechazado**). **Esto es exactamente un *stub* en el sentido de Jacobson (Cap. 10.3.2.1):** un componente de implementación esquelética usado para desarrollar y probar el flujo que depende de él, sin necesidad del componente real.
- **Cumplimiento de RNF-EXT-01:** como no se procesa pago real, no se capturan ni almacenan datos crudos de tarjeta. El formulario de checkout solo simula la captura. **No se persiste ningún dato sensible en ninguna tabla.**
- **Sin Edge Functions en el MVP.** No se introduce backend serverless en esta iteración. Todo corre en el cliente contra Supabase.

### Ruta de evolución (preparada, NO implementada ahora)

Cuando se decida procesar pagos reales, solo se agrega una segunda implementación de la misma interfaz, sin tocar `hooks/useCheckout` ni el dominio (gracias a la inversión de dependencias):

1. Crear `StripeGateway.js` que implemente `PaymentGateway` usando Stripe.js para tokenizar en el navegador (los datos de tarjeta nunca tocan la BD → PCI-DSS).
2. Añadir **una** Supabase Edge Function que ejecute el cargo del lado servidor, donde reside la clave secreta de Stripe.
3. Cambiar la implementación inyectada de `MockGateway` a `StripeGateway`. Nada más cambia.

---

## 6. Despliegue

El MVP **no se despliega** en esta entrega; se ejecuta en local para demostrar funcionalidades. El entorno queda preparado para un despliegue futuro:

- Variables de entorno (URL y clave anónima de Supabase) gestionadas vía archivo `.env` local, **nunca** versionado en Git.
- Estructura compatible con despliegue estático (Vite genera un build estático) cuando se decida publicar.
- La capa de pagos real y su Edge Function se incorporarían junto con el despliegue, no antes.

---

## 7. Convenciones de código (para coherencia y trazabilidad)

- **Nomenclatura del dominio en español**, igual que las clases de análisis (`Producto`, `Carrito`, `Pedido`, `DetallePedido`, `pedidoService`), para que la trazabilidad con la Entrega 2 sea evidente al revisar el código.
- **Convenciones de React en inglés** donde es idiomático (`useState`, `useEffect`, props estándar).
- Componentes en **PascalCase** (`ProductCard.jsx`); hooks con prefijo **use** en camelCase (`useCart.js`); servicios y utilidades en **camelCase**.
- Un componente por archivo; los componentes de Vista no contienen llamadas a Supabase ni lógica de negocio.
- Cada función de servicio que implemente una especificación estructurada de la Entrega 1 (`Modificar_Cantidad_Carrito`, `Procesar_Pago_Checkout`) debe respetar sus precondiciones, postcondiciones y efectos colaterales tal como están documentados.
- Cada caso de uso (CU-1, CU-2, CU-3), incluidos sus flujos alternativos (A1) y excepciones (E1), debe quedar cubierto por al menos una prueba unitaria en `tests/`.

---

*Este documento fija las reglas técnicas de la Entrega 3. Stack cerrado: Vite + React + Tailwind + React Router + Supabase + Vitest, con pasarela de pagos simulada (mock/stub) y sin despliegue ni Edge Functions en esta iteración. Cualquier cambio a estas decisiones debe registrarse aquí antes de implementarse.*

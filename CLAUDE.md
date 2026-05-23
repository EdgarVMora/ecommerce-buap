# CLAUDE.md — Instrucciones del proyecto

Plataforma de Comercio Electrónico (E-commerce) · MVP Iteración 1 · BUAP FCC · Ingeniería de Software · NRC 48148.
Equipo: Tototzintle de la Luz Emiliano · Vázquez Mora Edgar. Periodo: Primavera 2026.

Este archivo gobierna cómo se trabaja en este repositorio. **Léelo al inicio de cada sesión.** Para el detalle completo, consulta los documentos de `docs/` (son la autoridad del proyecto):

- `docs/CONTEXTO_PROYECTO_Entrega3.md` → el **qué** funcional (requerimientos, casos de uso, clases de análisis, trazabilidad).
- `docs/DECISIONES_STACK_Y_ARQUITECTURA.md` → el **cómo** técnico (stack, MVC, modelo de datos, decisión de pagos).
- `docs/wireframes.md` → la **UI** a construir (variante elegida de cada pantalla).
- `docs/wireframes/` → los wireframes originales en PDF (referencia visual).

Si una instrucción de una sesión contradice estos documentos, **gana el documento**; avísame de la contradicción antes de proceder.

---

## Stack (cerrado — no introducir nada fuera de esta lista)

Vite · React (componentes funcionales + Hooks) · Tailwind CSS · React Router · React Context API · Supabase (PostgreSQL + Auth + RLS) · Vitest + React Testing Library · Git/GitHub.

Lenguaje: **JavaScript con JSX** (`.jsx`). Pasarela de pagos: **solo mock/stub** en este MVP. Sin TypeScript, sin Edge Functions, sin despliegue en esta iteración.

---

## Arquitectura (MVC — regla dura)

Dependencias permitidas: **Vista → Controlador → Modelo**. Nunca a la inversa ni saltándose capas.

- **Modelo** = `src/services/` + esquema Supabase. Único lugar que toca la base de datos.
- **Vista** = `src/components/` y `src/pages/`. Presentación pura, sin lógica de negocio ni llamadas a datos.
- **Controlador** = `src/context/` y `src/hooks/`. Orquesta los casos de uso.

Estructura de carpetas (= modelo de implementación de Jacobson; cada carpeta es un subsistema):

```
src/
├── pages/                  # Vista: pantallas
├── components/             # Vista: UI reutilizable
├── context/                # Controlador: AuthContext, CartContext
├── hooks/                  # Controlador: useCart, useCheckout, useCatalog
├── services/               # Modelo: productoService, pedidoService
│   └── payments/           # PaymentGateway (interfaz) + MockGateway (stub)
├── lib/                    # supabaseClient, config, constantes
└── tests/                  # Vitest
```

---

## Modelo de datos (tablas Supabase — no inventar columnas)

- `perfiles`: id (FK auth.users), nombre, rol (`'cliente'`/`'admin'`).
- `productos`: id, nombre, descripcion, precio, stock, imagen_url, activo.
- `pedidos`: id, id_usuario, estado (`'pagada'`/`'pendiente'`/`'rechazada'`), total, numero_confirmacion, created_at.
- `detalle_pedido`: id, id_pedido, id_producto, nombre_producto, precio_unitario, cantidad, subtotal (snapshot inmutable).

Carrito e ItemCarrito **no se persisten en BD**: viven en `CartContext` + `localStorage`.

---

## Convenciones de código

- **Dominio en español** (igual que las clases de análisis): `Producto`, `Carrito`, `Pedido`, `DetallePedido`, `productoService`, `pedidoService`. Esto preserva la trazabilidad con la Entrega 2.
- Convenciones de React en inglés donde es idiomático (`useState`, `useEffect`, props).
- Componentes en PascalCase (`ProductCard.jsx`); hooks `useCamelCase`; servicios/utilidades en camelCase.
- Un componente por archivo. Los componentes de Vista no llaman a Supabase ni contienen reglas de negocio.
- Las funciones que implementan las especificaciones estructuradas (`Modificar_Cantidad_Carrito`, `Procesar_Pago_Checkout`) deben respetar sus precondiciones, postcondiciones y efectos colaterales documentados.

---

## Orden de construcción (por dependencia)

1. Autenticación (Característica 1 / CU-1) — fundación del resto.
2. Catálogo: listado + detalle (Característica 2 / CU-2).
3. Carrito (Característica 3 / CU-2 A1).
4. Checkout + pago mock (Característica 4 / CU-3).
5. Panel de administración: CRUD productos + ver órdenes (Características 5 y 6).
6. Pruebas unitarias en `tests/` (Vitest).

Cada caso de uso debe quedar cubierto por pruebas que incluyan su flujo básico, su alternativo (A1) y su excepción (E1).

---

## Guardarraíles (qué NO hacer)

- No agregar tecnologías fuera del stack cerrado.
- No procesar pagos reales ni almacenar datos de tarjeta: el `MockGateway` simula la respuesta. El formulario de pago es simulado.
- No inventar campos que no existen en el modelo de datos: **no hay tallas, colores, variantes, reseñas, calificaciones, marcas ni códigos promocionales** en este MVP.
- No crear Edge Functions ni configuración de despliegue en esta iteración.
- No versionar el archivo `.env` ni credenciales.
- Mantener todo **lo más simple posible**: es un MVP académico para demostrar funcionalidades en local.

---

## Comandos

- Desarrollo: `npm run dev`
- Pruebas: `npm run test` (Vitest)

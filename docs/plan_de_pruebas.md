# Plan de Pruebas — Plataforma de Comercio Electrónico (MVP Iteración 1)

> **Proyecto:** Plataforma de Comercio Electrónico — BUAP · FCC · Ingeniería de Software · NRC 48148.
> **Equipo:** Tototzintle de la Luz Emiliano · Vázquez Mora Edgar.
> **Periodo:** Primavera 2026.
> **Entregable:** 7.2 Plan de pruebas (Entrega 3 — Producto Final).
>
> Este documento es el **primer entregable de pruebas** de la Entrega 3. Se redacta sobre la base de la Entrega 1 (Especificación y Análisis), la Entrega 2 (Diseño y Arquitectura) y el código actual del repositorio. Cualquier conflicto con esos documentos debe resolverse a favor de ellos.

---

## 1. Introducción y objetivo

### 1.1 Propósito

Definir la **estrategia, los criterios y los casos de prueba** que verifican que el MVP de la plataforma cumple los requerimientos definidos en la Entrega 1 (RU-01..RU-06 y las dos especificaciones estructuradas), respetando las decisiones de arquitectura de la Entrega 2 y el stack cerrado documentado en `docs/DECISIONES_STACK_Y_ARQUITECTURA.md`.

### 1.2 Marco metodológico

El plan se apoya en:

- **Sommerville (2011), Cap. 8 — Software Testing.** Aporta la clasificación de niveles (unitarias, componente, sistema) y los principios de *requirements-based testing*: cada prueba se traza a un requerimiento. La elección de cobertura por particiones se sigue para los casos derivados de las especificaciones estructuradas.
- **Jacobson, Booch & Rumbaugh (1999), Cap. 11 — Pruebas.** Aporta el principio de derivar casos de prueba desde los casos de uso, cubriendo el **flujo básico**, los **flujos alternativos (A1, A2…)** y las **excepciones (E1, E2…)** documentadas.

### 1.3 Audiencia

Equipo de desarrollo, docente titular de la asignatura y cualquier persona que retome el proyecto en iteraciones futuras (estudiantes, evaluadores).

---

## 2. Alcance

### 2.1 Dentro del alcance

Las **6 características** del MVP definidas en la Entrega 1 (sec 3.4):

| # | Característica | Requerimientos cubiertos |
|---|---|---|
| 1 | Sistema de autenticación y registro | RU-01 |
| 2 | Catálogo dinámico de productos | RU-02 |
| 3 | Gestión del carrito de compras | RU-03 (incluye spec `Modificar_Cantidad_Carrito`) |
| 4 | Integración de pasarela de pagos (mock) | RU-04 (incluye spec `Procesar_Pago_Checkout`) |
| 5 | Panel de administración (CRUD productos) | RU-05 |
| 6 | Visualización de órdenes (admin) | RU-06 |

Además se verifican los casos de uso `CU-1 Registrarse`, `CU-2 Realizar Pedido` y `CU-3 Pagar Pedido` con sus tres flujos cada uno (básico, A1, E1).

### 2.2 Fuera del alcance

Por decisión documentada del MVP (CLAUDE.md y `docs/DECISIONES…`):

- **Procesamiento de pagos real** (Stripe u otro): el cobro se simula con `MockGateway`. No se verifican integraciones con proveedores externos.
- **Descuento de stock en BD tras un pago aprobado**: la RLS actual solo permite UPDATE de `productos` al rol `admin`; el descuento requeriría un trigger SQL o una Edge Function, explícitamente fuera de esta iteración.
- **Despliegue y pruebas en infraestructura productiva**: el MVP corre en local.
- **Pruebas de carga y rendimiento detallado**: el RNF-PRO-01 (≤ 2 s) se valida cualitativamente; queda fuera el *performance testing* automatizado.
- **Funcionalidades excluidas del modelo**: tallas, colores y variantes de producto, reseñas, calificaciones, marca/diseñador, códigos promocionales, cálculo de envío real y datos crudos de tarjeta. Estas no existen en el dominio y por lo tanto no se prueban.

---

## 3. Estrategia y niveles de prueba

### 3.1 Enfoque general

Se adopta una estrategia de **pruebas de desarrollo** (Sommerville Cap. 8.1): el propio equipo escribe y ejecuta las pruebas durante la construcción del MVP. Las pruebas viven en el repositorio bajo `src/tests/` y se ejecutan con `npm run test` (modo watch) o `npm run test:run` (una sola corrida).

### 3.2 Niveles aplicados

| Nivel (Sommerville) | Aplicación en este MVP |
|---|---|
| **Unitario** (8.1.1) | Núcleo del plan. Pruebas de funciones puras del Modelo (servicios) y de la lógica del Controlador (hooks, contexts). Ejemplo: `CartContext`, `useCheckout`, `MockGateway`. |
| **Componente** (8.1.3) | Pruebas de componentes React renderizados con React Testing Library. Verifican la integración Vista–Controlador (la pantalla consume el hook correcto y reacciona a los datos). Ejemplo: `Registro.test.jsx`, `Carrito.test.jsx`. |
| **Sistema / End-to-End** (8.1.4) | **Manual** en esta iteración: el equipo navega los flujos completos en el navegador contra una instancia real de Supabase. No se automatiza con Playwright/Cypress por simplicidad del MVP y porque el alcance lo permite. |
| **Aceptación / Usuario** (8.4) | Validación informal con el docente y con un compañero como usuario externo (alpha testing en el sentido de Sommerville 8.4). |

### 3.3 Por qué unit + componente como foco

Sommerville recomienda *requirements-based testing*: trazar cada caso a un requerimiento. La granularidad unitaria/componente permite cubrir exactamente esta trazabilidad porque cada RU y cada flujo de CU se mapea a una o varias funciones de servicio o a una pantalla. Las pruebas de sistema automatizadas serían valiosas pero exceden el costo razonable para un MVP académico cuyo objetivo es **demostrar metodología**, no cobertura industrial.

### 3.4 Pruebas TDD vs *test-after*

Se usa un enfoque pragmático *test-after*: escribir el componente o servicio, validarlo manualmente, y a continuación escribir las pruebas que aseguren los flujos críticos (básico, A1, E1). Sommerville (8.2) acepta este enfoque cuando el código de producción es exploratorio (típico de un primer MVP).

---

## 4. Enfoque de diseño de casos

### 4.1 Casos derivados de casos de uso (Jacobson Cap. 11)

Para cada caso de uso de la Entrega 1 se diseña **al menos un caso de prueba por cada flujo**:

| Caso de uso | Flujo básico | Flujo alternativo | Excepción |
|---|---|---|---|
| CU-1 Registrarse | datos válidos → cuenta creada | A1: correo ya registrado | E1: datos inválidos |
| CU-2 Realizar Pedido | listar/ver producto → agregar al carrito | A1: modificar carrito | E1: producto no disponible / sin stock |
| CU-3 Pagar Pedido | tarjeta aprobada → pedido `pagada` | A1: efectivo → pedido `pendiente` | E1: pago rechazado |

### 4.2 Casos derivados de las especificaciones estructuradas

Las dos funciones especificadas en lenguaje natural estructurado (Sommerville Cap. 4) se verifican atacando explícitamente cada cláusula:

**`Modificar_Cantidad_Carrito` (RU-03 / CU-2 A1)**

| Cláusula | Caso de prueba derivado |
|---|---|
| Precondición — id_producto existe en carrito | Verificar respuesta correcta cuando el producto **no** existe (control de la precondición). |
| Postcondición — cantidad y totales actualizados | Verificar que tras llamar la función con una `nueva_cantidad` válida, las salidas `subtotal_producto` y `total_carrito` reflejan el cambio. |
| Efecto colateral — ninguno sobre inventario físico | Verificar (de forma directa) que `nueva_cantidad ≤ 0` elimina la línea y devuelve `mensaje_estado` apropiado, sin tocar la BD. |
| Validación de stock | `nueva_cantidad > stock_disponible` debe devolver `mensaje_estado = "Stock insuficiente"` y no mutar el estado. |

**`Procesar_Pago_Checkout` (RU-04 / CU-3)**

| Cláusula | Caso de prueba derivado |
|---|---|
| Precondición — carrito no vacío + usuario autenticado + total > 0 | Verificar que sin sesión o con carrito vacío el hook devuelve error sin llamar a la pasarela. |
| Acción — POST a pasarela; si OK, crea registro en pedidos | Verificar que tras un `estadoTransaccion = true` se invoca `crearPedido` con el `numero_confirmacion` del gateway. |
| Postcondición — pedido en estado "pagada" vinculado al `id_usuario` | Verificar el payload exacto pasado a `crearPedido` (`estado: 'pagada'`, `idUsuario` del session). |
| Efecto colateral — vaciar carrito tras éxito | Verificar que tras éxito se invoca `vaciar()` del `CartContext`. |
| E1 — pago rechazado | Verificar que `estadoTransaccion = false` deja el carrito intacto, no crea pedido y deja `estado = 'error'`. |

### 4.3 Particiones de equivalencia (Sommerville 8.1.2)

Donde aplica, se eligen entradas representativas de cada partición en lugar de exhaustividad:

- **Stock**: `0` (agotado, partición límite), `> 0` (disponible).
- **Cantidad en carrito**: `≤ 0` (elimina), `1..stock` (válida), `> stock` (rechazada).
- **Resultado de la pasarela**: aprobado, rechazado, datos inválidos (tres particiones diferenciadas por el `MockGateway`).
- **Rol de usuario**: anónimo, cliente, admin (tres particiones que ejercitan `ProtectedRoute` y `AdminRoute`).

---

## 5. Entorno de pruebas

### 5.1 Herramientas

| Componente | Tecnología | Rol |
|---|---|---|
| Runner | **Vitest 4** | Ejecutor de pruebas, integrado con Vite. |
| DOM virtual | **jsdom** | Simula el DOM del navegador en Node. |
| Render React | **@testing-library/react** | Renderiza componentes y permite asertar sobre lo que ve el usuario. |
| Aserciones DOM | **@testing-library/jest-dom** | Matchers como `toBeInTheDocument`, `toBeDisabled`. |
| Interacción | **@testing-library/user-event** | Simulación realista de tecleo/clic. |
| Mocks | `vi.mock()` de Vitest | Aislamiento de Supabase y servicios externos. |

Configuración en `vite.config.js` (sección `test`) y bootstrap en `src/tests/setup.js`.

### 5.2 Sustitutos (stubs) y dobles de prueba

- **`MockGateway`** (`src/services/payments/MockGateway.js`) — Es el stub permanente de `PaymentGateway` en la aplicación, **no solo en las pruebas**. Sirve como sustituto del proveedor real de pagos durante todo el MVP, según Jacobson Cap. 10.3.2.1. Para forzar el rechazo (E1) se usa un número de tarjeta terminado en `0000`.
- **Mocks de `supabaseClient`**: cuando un test toca un servicio (`perfilService`, `productoService`, `pedidoService`), se mockea el servicio entero con `vi.mock(...)`. Esto evita golpear la BD real durante CI y mantiene los tests deterministas.
- **Mock de `useAuth` y `useCart`** en `useCheckout.test.jsx` para aislar el controlador del estado real.

### 5.3 Datos de prueba

Datos sintéticos definidos dentro de cada archivo de pruebas (no se comparten ficheros de fixtures en esta iteración):

- **Productos demo**: 3 productos con stock variado (`stock: 12`, `stock: 25`, `stock: 0`) que cubren las particiones disponible / agotado.
- **Usuario demo**: `{ id: 'u-1', email: 'a@b.com' }` para escenarios autenticados.
- **Tarjetas demo**: número terminado en `0000` para rechazo (E1); cualquier otro para aprobación.
- **Carrito demo**: precargado vía `localStorage.setItem('carrito-buap-v1', …)` en tests de Carrito y BottomNav.

---

## 6. Criterios de entrada, salida y aceptación

### 6.1 Criterios de entrada (cuándo se puede ejecutar la batería)

- El repositorio compila: `npm run build` termina sin error.
- Dependencias instaladas (`npm install`).
- Variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` configuradas en `.env` (las pruebas no las usan en este nivel porque Supabase está mockeado, pero el bootstrap del cliente requiere su presencia).

### 6.2 Criterio individual de paso/falla

Una prueba **PASA** si todas sus aserciones se cumplen sin lanzar excepción. Vitest reporta el desglose por archivo y por caso.
Una prueba **FALLA** si:
- Una aserción `expect(...).toX()` no se cumple.
- Se lanza una excepción no esperada durante el render o la acción.
- Excede el timeout por defecto de Vitest (5 s).

### 6.3 Criterio de salida (cuándo termina la fase de pruebas)

- **100 % de los casos planificados en la matriz están escritos y ejecutándose** (no quedan casos como TODO).
- **100 % de los casos PASA** en la corrida final que se documenta en el reporte (entregable 7.3).
- Cada flujo (básico, A1, E1) de cada CU está cubierto por al menos un caso PASA.
- Cada cláusula de las dos especificaciones estructuradas está cubierta por al menos un caso PASA.

### 6.4 Criterio de aceptación del entregable

El docente puede ejecutar `npm run test:run` y observar:
1. Un número de archivos y de casos consistente con esta matriz.
2. Una salida “Tests N passed” sin fallos.
3. Trazabilidad evidente entre el código de la prueba y el CU/RU que verifica (asegurada por comentarios al inicio de cada archivo).

---

## 7. Matriz de casos de prueba

> Convención de IDs: `CP-NN`. Cada caso está trazado a un caso de uso (CU-x), a un requerimiento de usuario (RU-yy) o a una característica del MVP. La columna “Archivo de prueba previsto” indica la ruta esperada bajo `src/tests/`.

### 7.1 Característica 1 — Autenticación (CU-1)

| ID | Descripción | CU/RU | Precondiciones | Datos de entrada | Pasos | Resultado esperado | Archivo previsto |
|---|---|---|---|---|---|---|---|
| **CP-01** | Registro con datos válidos crea cuenta | CU-1 flujo básico · RU-01 | Sin sesión activa; servicio `registrarUsuario` mockeado con éxito | nombre=`Edgar`, correo=`edgar@example.com`, contraseña=`secreto123` | 1. Renderizar `/registro`. 2. Llenar los 3 campos. 3. Pulsar “Crear cuenta”. | El servicio `registrarUsuario` se invoca con exactamente esos datos; no se muestran errores de validación. | `src/tests/Registro.test.jsx` |
| **CP-02** | Correo ya registrado → A1 | CU-1 A1 · RU-01 | Servicio mock devuelve `{ error: { tipo: 'correo_duplicado' } }` | correo=`existente@example.com` (más nombre y contraseña válidos) | 1. Llenar y enviar el formulario. | La pantalla muestra el mensaje “Ese correo ya está registrado.” en `role="alert"`. | `src/tests/Registro.test.jsx` |
| **CP-03** | Datos inválidos → E1 (validación inline) | CU-1 E1 · RU-01 | Servicio mock disponible (no debe llamarse) | correo=`no-es-correo`, contraseña=`123` | 1. Llenar el formulario con datos no válidos. 2. Enviar. | El servicio **no** se llama; se muestran inline “Ingresa un correo válido.” y “La contraseña debe tener al menos 6 caracteres.” | `src/tests/Registro.test.jsx` |
| **CP-04** | Login con credenciales válidas | RU-01 (refuerzo de CU-1) | Servicio `iniciarSesion` mock con éxito | correo y contraseña no vacíos | 1. Llenar formulario `/login`. 2. Enviar. | El servicio se invoca con los datos correctos. | `src/tests/Login.test.jsx` |
| **CP-05** | Login con credenciales inválidas | RU-01 (E1 análoga) | Servicio mock devuelve `{ error: { tipo: 'credenciales_invalidas' } }` | correo y contraseña no vacíos pero incorrectos | 1. Llenar y enviar. | Se muestra “Correo o contraseña incorrectos.” en `role="alert"`. | `src/tests/Login.test.jsx` |

### 7.2 Característica 2 — Catálogo (CU-2)

| ID | Descripción | CU/RU | Precondiciones | Datos de entrada | Pasos | Resultado esperado | Archivo previsto |
|---|---|---|---|---|---|---|---|
| **CP-06** | El catálogo lista productos activos | CU-2 flujo básico · RU-02 | `listarProductos` mock devuelve 3 productos demo | — | 1. Renderizar `/explorar`. | Se ven los 3 productos por nombre en la rejilla. | `src/tests/Explorar.test.jsx` |
| **CP-07** | Búsqueda filtra por nombre | RU-02 (sub-flujo) | Mismos productos demo | query=`lino` | 1. Renderizar `/explorar`. 2. Tipear `lino` en la búsqueda. | Solo los productos cuyo nombre contiene “lino” se muestran. | `src/tests/Explorar.test.jsx` |
| **CP-08** | Estado vacío sin coincidencias | RU-02 | Productos demo cargados | query=`no-existe-nada` | 1. Tipear en la búsqueda. | Aparece “No se encontraron productos.”. | `src/tests/Explorar.test.jsx` |
| **CP-09** | Detalle muestra nombre, descripción y stock | CU-2 flujo básico · RU-02 | `obtenerProducto` mock devuelve un producto | id=`p1` | 1. Renderizar `/producto/p1`. | Aparecen título, descripción y “Stock disponible: 12”. | `src/tests/ProductoDetalle.test.jsx` |
| **CP-10** | Producto no encontrado → E1 | CU-2 E1 · RU-02 | Mock devuelve `{ error: { tipo: 'no_encontrado' } }` | id=`p-inexistente` | 1. Renderizar la ruta del detalle. | Se muestra “Producto no encontrado.” y enlace de regreso al catálogo. | `src/tests/ProductoDetalle.test.jsx` |
| **CP-11** | Stock 0 deshabilita CTA → E1 | CU-2 E1 · RU-02 | Mock devuelve producto con `stock: 0` | id=`p2` | 1. Renderizar `/producto/p2`. | El botón “Agotado” está `disabled`. | `src/tests/ProductoDetalle.test.jsx` |

### 7.3 Característica 3 — Carrito (CU-2 A1, spec `Modificar_Cantidad_Carrito`)

| ID | Descripción | CU/RU/Spec | Precondiciones | Datos de entrada | Pasos | Resultado esperado | Archivo previsto |
|---|---|---|---|---|---|---|---|
| **CP-12** | Agregar producto nuevo y calcular totales | CU-2 A1 · RU-03 | Carrito vacío | producto demo con `stock: 5`, cantidad=2 | 1. Llamar `agregar({ producto, cantidad: 2 })`. | `items.length = 1`, `total = 200`, `totalItems = 2`. | `src/tests/CartContext.test.jsx` |
| **CP-13** | Agregar dos veces el mismo producto incrementa cantidad | CU-2 A1 · RU-03 | Carrito vacío | mismo producto, cantidades 1 y 2 | 1. `agregar` con 1. 2. `agregar` con 2. | `items.length = 1`, `items[0].cantidad = 3`. | `src/tests/CartContext.test.jsx` |
| **CP-14** | Agregar respeta el stock disponible | RU-03 · partición “sobre el tope” | producto con `stock: 5` | cantidad=99 | 1. `agregar` con 99. | La cantidad final queda en 5; respuesta `{ ok: true }`. | `src/tests/CartContext.test.jsx` |
| **CP-15** | **Spec MCC — postcondición**: actualizar cantidad y totales | Spec `Modificar_Cantidad_Carrito` · RU-03 | Carrito con producto demo y cantidad=1 | id=`p1`, nueva_cantidad=3 | 1. `modificarCantidad('p1', 3)`. | Salida `{ mensaje_estado: 'OK', subtotal_producto: 300, total_carrito: 300 }` y `items[0].cantidad = 3`. | `src/tests/CartContext.test.jsx` |
| **CP-16** | **Spec MCC — efecto colateral**: cantidad ≤ 0 elimina la línea | Spec `Modificar_Cantidad_Carrito` · RU-03 | Carrito con un producto | nueva_cantidad=0 | 1. `modificarCantidad('p1', 0)`. | Mensaje contiene “eliminado”; `items.length = 0`; `total_carrito = 0`. | `src/tests/CartContext.test.jsx` |
| **CP-17** | **Spec MCC — validación de stock** | Spec `Modificar_Cantidad_Carrito` · RU-03 | Carrito con producto cuyo `stock_disponible = 5` | nueva_cantidad=99 | 1. `modificarCantidad('p1', 99)`. | `mensaje_estado` contiene “Stock insuficiente”; carrito no se modifica. | `src/tests/CartContext.test.jsx` |
| **CP-18** | Eliminar línea desde la API | RU-03 | Carrito con un item | id=`p1` | 1. `eliminar('p1')`. | `items.length = 0`. | `src/tests/CartContext.test.jsx` |
| **CP-19** | Vaciar el carrito | RU-03 (preparación para CU-3) | Carrito con dos items | — | 1. `vaciar()`. | `items.length = 0`, `total = 0`. | `src/tests/CartContext.test.jsx` |
| **CP-20** | Persistencia: rehidrata desde localStorage | RU-03 (apoyo a “sesión persistente” de Característica 1) | `localStorage` precargado con un item | — | 1. Montar el provider. | El estado inicial refleja el item; `total` correcto. | `src/tests/CartContext.test.jsx` |
| **CP-21** | Página Carrito: estado vacío | RU-03 (UI) | `localStorage` limpio | — | 1. Renderizar `/carrito`. | Aparece “Tu carrito está vacío” y enlace a explorar. | `src/tests/Carrito.test.jsx` |
| **CP-22** | Página Carrito: lista y total | RU-03 (UI) | Carrito con dos líneas | — | 1. Renderizar `/carrito`. | Se ven ambos nombres y el subtotal/total `$250`. | `src/tests/Carrito.test.jsx` |
| **CP-23** | Página Carrito: botón “+” aumenta cantidad | RU-03 (UI) | Carrito con un item de cantidad=1 | — | 1. Pulsar “Aumentar cantidad de Blazer”. | La cantidad mostrada pasa a 2. | `src/tests/Carrito.test.jsx` |
| **CP-24** | Página Carrito: botón “Eliminar” | RU-03 (UI) | Carrito con un item | — | 1. Pulsar “Eliminar Blazer de Lino del carrito”. | La página vuelve al estado vacío. | `src/tests/Carrito.test.jsx` |
| **CP-25** | BottomNav muestra badge con totalItems | RU-03 (UI global) | `localStorage` con item de cantidad=3 | — | 1. Renderizar la barra. | Aparece el badge con texto `3 artículos en el carrito`. | `src/tests/BottomNav.test.jsx` |

### 7.4 Característica 4 — Checkout (CU-3, spec `Procesar_Pago_Checkout`)

| ID | Descripción | CU/RU/Spec | Precondiciones | Datos de entrada | Pasos | Resultado esperado | Archivo previsto |
|---|---|---|---|---|---|---|---|
| **CP-26** | **CU-3 flujo básico**: tarjeta aprobada crea pedido `pagada` | CU-3 flujo básico · RU-04 · Spec PPC | Usuario autenticado; carrito con total>0; pasarela mock = aprobada | tokenTarjeta=`4242424242424242` | 1. Llamar `pagarConTarjeta`. | Se invoca `crearPedido` con `estado='pagada'` y el `numero_confirmacion` del gateway; `estado='exito'`; `pedido.numero_confirmacion='MOCK-…'`. | `src/tests/useCheckout.test.jsx` |
| **CP-27** | **Spec PPC — efecto colateral**: vacía el carrito tras éxito | Spec `Procesar_Pago_Checkout` · RU-04 | Igual que CP-26 | — | 1. Ejecutar pago aprobado. | El spy de `vaciar()` se llama exactamente una vez. | `src/tests/useCheckout.test.jsx` |
| **CP-28** | **CU-3 E1**: pago rechazado | CU-3 E1 · RU-04 · Spec PPC | Pasarela mock devuelve `estadoTransaccion=false` | tokenTarjeta=`4242424242420000` | 1. Llamar `pagarConTarjeta`. | `crearPedido` **no** se invoca; `vaciar` **no** se invoca; `estado='error'`; `error.mensaje` contiene “rechazado”. | `src/tests/useCheckout.test.jsx` |
| **CP-29** | **CU-3 A1**: pago en efectivo | CU-3 A1 · RU-04 | Usuario autenticado; carrito con total>0 | — | 1. Llamar `pagarConEfectivo`. | La pasarela **no** se invoca; `crearPedido` se llama con `estado='pendiente'`, `numeroConfirmacion=null`; carrito se vacía; `estado='exito'`. | `src/tests/useCheckout.test.jsx` |
| **CP-30** | Reintentar tras error limpia el estado | RU-04 (UX de E1) | Estado previo `error` por pago rechazado | — | 1. Llamar `reintentar()`. | `estado='idle'`, `error=null`. | `src/tests/useCheckout.test.jsx` |
| **CP-31** | MockGateway aprueba con datos válidos | Spec `Procesar_Pago_Checkout` · RU-04 | — | token=`4242…4242`, total=100, idUsuario=`u1` | 1. Invocar `procesarPago`. | `estadoTransaccion=true`, `numeroConfirmacion` con prefijo `MOCK-`. | `src/tests/MockGateway.test.js` |
| **CP-32** | MockGateway rechaza tarjeta terminada en 0000 (E1 simulado) | CU-3 E1 · Spec PPC · RU-04 | — | token=`4242…0000` | 1. Invocar `procesarPago`. | `estadoTransaccion=false`, `numeroConfirmacion=null`, `mensaje` contiene “rechazado”. | `src/tests/MockGateway.test.js` |
| **CP-33** | MockGateway rechaza datos inválidos (precondiciones del gateway) | Spec PPC · RU-04 | — | token vacío, total=0, idUsuario vacío (3 escenarios) | 1. Invocar `procesarPago` con cada combinación inválida. | `estadoTransaccion=false` en los tres casos. | `src/tests/MockGateway.test.js` |

### 7.5 Característica 5 — Panel admin (RU-05)

| ID | Descripción | RU | Precondiciones | Datos de entrada | Pasos | Resultado esperado | Archivo previsto |
|---|---|---|---|---|---|---|---|
| **CP-34** | `AdminRoute` redirige a `/login` sin sesión | RU-05 (control de acceso) | `useAuth` mock = `{ usuario: null }` | ruta=`/admin` | 1. Renderizar la ruta. | Se renderiza “pantalla login” (placeholder de redirección). | `src/tests/AdminRoute.test.jsx` |
| **CP-35** | `AdminRoute` redirige a `/` si rol ≠ admin | RU-05 (control de acceso) | `useAuth` mock = `{ usuario, perfil: { rol: 'cliente' } }` | ruta=`/admin` | 1. Renderizar. | Se renderiza “inicio público”. | `src/tests/AdminRoute.test.jsx` |
| **CP-36** | `AdminRoute` permite paso al admin | RU-05 | `useAuth` mock con `rol: 'admin'` | ruta=`/admin` | 1. Renderizar. | Se renderiza el contenido protegido. | `src/tests/AdminRoute.test.jsx` |
| **CP-37** | Lista admin muestra activos e inactivos con su estado | RU-05 | `listarTodosProductos` mock con 1 activo + 1 inactivo | — | 1. Renderizar `/admin/productos`. | Se ven ambos productos y sus etiquetas “activo” / “inactivo”. | `src/tests/AdminProductos.test.jsx` |
| **CP-38** | Botón Desactivar invoca `cambiarEstadoProducto` | RU-05 | Producto activo en lista | id=`p1` | 1. Pulsar “Desactivar”. | Se llama `cambiarEstadoProducto('p1', false)`. | `src/tests/AdminProductos.test.jsx` |
| **CP-39** | Crear producto con datos válidos navega a la lista | RU-05 | — | nombre=`Sombrero`, precio=`120`, stock=`15` | 1. Llenar formulario `/admin/productos/nuevo`. 2. Pulsar “Crear producto”. | `crearProducto` se invoca con esos datos; el router muestra la lista. | `src/tests/AdminProductoForm.test.jsx` |
| **CP-40** | Validación: precio negativo no envía | RU-05 (defensa) | — | precio=`-5`, stock=`0` | 1. Llenar y enviar. | `crearProducto` **no** se llama; mensaje “precio debe ser un número mayor o igual a 0”. | `src/tests/AdminProductoForm.test.jsx` |

### 7.6 Característica 6 — Visualización de órdenes admin (RU-06)

| ID | Descripción | RU | Precondiciones | Datos de entrada | Pasos | Resultado esperado | Archivo previsto |
|---|---|---|---|---|---|---|---|
| **CP-41** | Lista admin de pedidos vacía | RU-06 | `listarTodosPedidos` mock devuelve `[]` | — | 1. Renderizar `/admin/pedidos`. | Aparece “No hay pedidos registrados.”. | `src/tests/AdminPedidos.test.jsx` |
| **CP-42** | Lista admin renderiza número, usuario, total y estado | RU-06 | Mock con 2 pedidos (uno `pagada`, uno `pendiente`) | — | 1. Renderizar. | Se ven los dos `numero_confirmacion` / `id`, ambos estados como badge, ambos nombres de usuario y ambos totales formateados. | `src/tests/AdminPedidos.test.jsx` |

### 7.7 Pruebas estructurales y navegación

| ID | Descripción | RU | Precondiciones | Datos de entrada | Pasos | Resultado esperado | Archivo previsto |
|---|---|---|---|---|---|---|---|
| **CP-43** | BottomNav renderiza los 4 destinos del wireframe | Wireframe global / RNF-PRO-04 | Sesión cualquiera | — | 1. Renderizar la barra. | Aparecen los enlaces Inicio · Explorar · Carrito · Cuenta. | `src/tests/BottomNav.test.jsx` |
| **CP-44** | BottomNav no muestra badge con carrito vacío | RU-03 (UI) | `localStorage` limpio | — | 1. Renderizar. | No existe el `aria-label "artículos en el carrito"`. | `src/tests/BottomNav.test.jsx` |
| **CP-45** | Página Detalle: "Agregar al carrito" agrega y confirma | RU-02 + RU-03 (integración) | Mock devuelve producto con stock>0 | id=`p1` | 1. Renderizar detalle. 2. Pulsar “Agregar al carrito”. | Aparece “Producto agregado al carrito”. | `src/tests/ProductoDetalle.test.jsx` |
| **CP-46** | Página Detalle: stock 0 marca “Agotado” (refuerzo de CP-11) | RU-02 (UI) | Mock con `stock: 0` | id=`p2` | 1. Renderizar. | Aparece la etiqueta “Agotado” al menos una vez. | `src/tests/ProductoDetalle.test.jsx` |

---

## 8. Riesgos y responsables

### 8.1 Riesgos del plan

| # | Riesgo | Probabilidad | Impacto | Mitigación |
|---|---|---|---|---|
| R1 | **Drift entre el esquema de Supabase y los servicios** (renombre de columnas, cambios de FK). Las pruebas mockean Supabase, por lo que no detectan el drift. | Media | Alto | Validación manual periódica desde el panel admin contra una BD real; checklist al cerrar cada Iteración. |
| R2 | **Cobertura limitada a unitario/componente**: bugs de integración entre capas reales pueden pasar inadvertidos. | Media | Medio | Pruebas de sistema manuales documentadas en el manual de usuario (Entrega 7.4) — flujos completos navegados antes de la entrega final. |
| R3 | **Pasarela real no se prueba**: solo `MockGateway`. Cuando se sustituya, los casos CP-26..CP-33 dejarán de validar el integrador. | Baja en MVP | Alto en producción | El contrato `PaymentGateway` aísla el cambio; basta con repetir la misma matriz contra la nueva implementación. |
| R4 | **Email confirmation en Supabase Auth**: si está activado, el flujo de registro completo no termina con sesión hasta confirmar el correo, lo que afecta el caso CP-01 en pruebas end-to-end manuales (no en unitarias). | Media | Bajo | Documentado en el README y en el manual: desactivar “Confirm email” para el demo. |
| R5 | **Stock no se descuenta en BD**: limitación documentada del MVP. Un cliente podría comprar más unidades que las disponibles si dos sesiones concurren. | Media | Medio (académico, no productivo) | Documentado como “fuera de alcance del MVP”; aparece en el manual y queda como deuda técnica para la iteración 2. |
| R6 | **URLs externas (Unsplash) en el seed**: si una URL deja de responder, las imágenes no cargan. | Baja | Bajo | El componente `ImagenProducto` tiene `onError` → placeholder; las pruebas no dependen de URLs reales. |

### 8.2 Responsables

| Rol | Asignado | Responsabilidades |
|---|---|---|
| Coordinación del plan | Vázquez Mora Edgar | Estructura del plan, trazabilidad CU↔CP, integración con la suite Vitest, ejecución del reporte (Entrega 7.3). |
| Diseño y mantenimiento de pruebas | Tototzintle de la Luz Emiliano | Escritura de pruebas faltantes que detecte el reporte, revisión de datos sintéticos, mantenimiento del `MockGateway` y de los mocks de servicios. |
| Pruebas de sistema manuales | Ambos integrantes | Recorrido end-to-end del MVP en navegador antes de cada entrega; alta el rol admin en Supabase; verificación del flujo `efectivo` (A1) y `tarjeta 0000` (E1) en BD real. |
| Verificación de aceptación | Docente titular (López Muñoz Mauro Alberto) | Validación final del cumplimiento de la sección 6.4. |

---

## 9. Trazabilidad — resumen

| Característica | Casos de prueba |
|---|---|
| 1. Autenticación (CU-1) | CP-01 a CP-05 |
| 2. Catálogo (CU-2) | CP-06 a CP-11 |
| 3. Carrito (CU-2 A1, spec `Modificar_Cantidad_Carrito`) | CP-12 a CP-25 |
| 4. Checkout (CU-3, spec `Procesar_Pago_Checkout`) | CP-26 a CP-33 |
| 5. Panel admin productos (RU-05) | CP-34 a CP-40 |
| 6. Órdenes admin (RU-06) | CP-41 a CP-42 |
| Navegación / UI global | CP-43 a CP-46 |

**Total planificado:** 46 casos de prueba distribuidos en 13 archivos de Vitest. Esta cantidad coincide con la suite actual del repositorio (`npm run test:run` → 13 archivos / 46 PASA al cierre de este documento).

---

*Versión 1.0 — emitida junto con el cierre del código fuente del MVP. La ejecución de esta matriz se documenta en el siguiente entregable: `docs/reporte_pruebas.md` (Entrega 7.3).*

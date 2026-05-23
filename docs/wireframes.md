# Especificación de Pantallas (Wireframes) — Set elegido

> **Propósito.** Fija qué variante de cada pantalla se implementa y describe en texto su contenido y flujo, para que la UI se construya sin ambigüedad y sin inventar elementos. Complementa al PDF original en `docs/wireframes/`. Ante diferencias, **este archivo manda** sobre el PDF, porque aquí ya están aplicadas las simplificaciones del MVP.
>
> **Estilo global:** mobile-first 375px. Color primario terracota `#c45c2a` (botones CTA). Tipografías Caveat (títulos/display) y Space Mono (metadatos). Fondo claro, texto oscuro.
>
> **Elementos globales presentes en todas las pantallas (salvo login/registro):**
> - **Barra de navegación inferior** con 4 destinos: Inicio · Explorar · Carrito · Cuenta. El ícono de Carrito muestra un *badge* con el número de artículos.
> - El "marco de teléfono" del PDF (hora 9:41, batería 87%) es solo decoración del wireframe: **no se implementa**.
>
> **Simplificaciones del MVP aplicadas a todas las pantallas (NO agregar):** sin tallas, colores ni variantes de producto; sin reseñas ni calificaciones; sin marca/diseñador; sin código promocional; sin cálculo de envío (siempre "Gratis"); el pago es **simulado**.

---

## 1. Autenticación — Registro e Inicio de Sesión

*(No tiene wireframe dedicado en el PDF; se define aquí por ser la fundación, CU-1.)*

**Pantalla de Registro.** Formulario simple centrado: campos `Nombre`, `Correo`, `Contraseña` y botón CTA terracota "Crear cuenta". Enlace inferior "¿Ya tienes cuenta? Inicia sesión".
- Flujo básico: datos válidos → crea cuenta vía Supabase Auth → redirige al catálogo.
- A1 (correo ya registrado): mensaje "Ese correo ya está registrado" y solicita otro.
- E1 (datos inválidos): validación inline (correo con formato, contraseña mínima) con mensaje de error.

**Pantalla de Inicio de Sesión.** Campos `Correo` y `Contraseña`, botón "Iniciar sesión", enlace a Registro. Credenciales inválidas → mensaje de error.

Traza a: Característica 1 · RU-01 · CU-1.

---

## 2. Listado de Productos — Variante A: Rejilla de 2 columnas

**Variante elegida: A (2-Column Grid).** Es la vista estándar y la más simple.

Contenido de la pantalla:
- Encabezado con barra de búsqueda ("buscar...") por nombre de producto.
- Título de sección (p. ej. "Productos") con conteo de artículos.
- **Rejilla de 2 columnas** (`grid-cols-2 gap-2 px-2.5`). Cada tarjeta de producto muestra: imagen, nombre, precio y un botón "+ Carrito" en línea.
- Indicador de stock cuando sea bajo o agotado (p. ej. "Agotado" deshabilita el botón).

**Omitido del wireframe A para simplificar:** los chips de categoría/filtro ("All · Clothing · Shoes · Sale") y el ordenamiento. La búsqueda por texto es suficiente para el MVP. *(Si sobra tiempo, las categorías quedan como mejora opcional.)*

Tap en una tarjeta → navega al Detalle. Tap en "+ Carrito" → agrega 1 unidad al carrito (verificando stock).

Traza a: Característica 2 · RU-02 · CU-2 (mostrar productos).

---

## 3. Detalle del Producto — Variante A: Imagen full-bleed

**Variante elegida: A (Full-bleed Image).** Es la más limpia y la que mejor encaja con nuestro modelo de datos.

Contenido de la pantalla:
- Botón de regreso (←) arriba a la izquierda.
- Imagen grande del producto (full-bleed).
- Nombre del producto y precio.
- Descripción del producto.
- Indicador de stock disponible.
- (Opcional) Selector de cantidad antes de agregar.
- Botón CTA terracota ancho: "Agregar al carrito".

**Omitido del wireframe A para simplificar (NO implementar):** selector de tallas (XS–XL), calificación con estrellas y número de reseñas, "by Studio Volta" (marca), y el botón "Save"/lista de deseos. Ninguno existe en la tabla `productos`.

Agregar al carrito → suma el producto al `CartContext`; si el stock es insuficiente, muestra "Stock insuficiente" (excepción E1 de CU-2).

Traza a: Característica 2 · RU-02/RU-03 · CU-2.

---

## 4. Carrito de Compras — Variante A: Lista estándar

**Variante elegida: A (Standard List).** Más simple que la variante con gestos de swipe.

Contenido de la pantalla:
- Título "Mi carrito" y conteo de artículos.
- **Lista de líneas**, una por producto. Cada línea muestra: miniatura, nombre, control de cantidad `[−] n [+]`, subtotal de la línea y un botón de eliminar (×).
- Resumen al pie: `Subtotal`, `Envío: Gratis`, `Total`.
- Botón CTA terracota ancho: "Proceder al pago → $Total".
- Estado vacío: mensaje "Tu carrito está vacío" + enlace a explorar productos.

**Omitido del wireframe A para simplificar (NO implementar):** campo de "Promo Code", y la metadata de talla/color por línea ("Size M · Beige").

Los controles `[−]`/`[+]` y el eliminar implementan `Modificar_Cantidad_Carrito`: recalculan subtotal de línea y total en tiempo real (RU-03). El carrito vive en `CartContext` + `localStorage`.

Traza a: Característica 3 · RU-03 · CU-2 (A1).

---

## 5. Flujo de Checkout — 3 pasos (con indicador de progreso)

Se conserva la estructura de **3 pasos** del wireframe (indicador de progreso Envío → Pago → Confirmación), respetando RNF-PRO-04 (≤ 4 pasos). El contenido se simplifica para el MVP.

**Paso 1 — Envío.** Indicador de progreso con el paso 1 activo. Formulario mínimo: `Nombre completo`, `Correo`, `Dirección`, `Ciudad / Código Postal`. Casilla **opt-in** (no marcada por defecto) "Quiero recibir novedades" (RNF-EXT-03). Botón "Continuar al pago →".
*Nota: la logística de envío está fuera de alcance; los datos se capturan pero no se calculan costos ni rutas. Envío siempre "Gratis".*

**Paso 2 — Pago.** Indicador con paso 1 ✓ y paso 2 activo. Muestra:
- **Resumen del pedido**: líneas de artículos y `Total` (esto cubre "el sistema muestra el total" de CU-3).
- **Método de pago** (selección única): "Tarjeta (simulada)" / "Efectivo contra entrega".
- Si elige Tarjeta: campos simulados `Número de tarjeta`, `Vencimiento / CVV`. **Estos datos no se almacenan ni se envían a ningún servicio real**; los procesa el `MockGateway`.
- Botón CTA terracota: "Realizar pago — $Total 🔒".

Comportamiento (CU-3):
- Tarjeta aprobada (mock) → crea `Pedido` estado "pagada" + `DetallePedido` (snapshot de precio), vacía el carrito → Paso 3.
- A1 — Efectivo: registra `Pedido` estado "pendiente" sin pasar por la pasarela → Paso 3.
- E1 — Pago rechazado (mock): no crea pedido, muestra "Pago rechazado" y ofrece reintentar.

**Paso 3 — Confirmación.** Estado de éxito: ícono ✓, "¡Pedido confirmado!", número de orden (`numero_confirmacion`), resumen de artículos y total. Botones "Seguir comprando" (vuelve al catálogo) y, opcionalmente, "Ver mis pedidos".

**Omitido del wireframe para simplificar (NO implementar):** métodos "Apple Pay" y "Bank Transfer" (solo Tarjeta simulada y Efectivo); "Track Order" y ventana de entrega estimada (no hay logística); guardar dirección entre sesiones.

Traza a: Característica 4 · RU-04 · CU-3 · especificación `Procesar_Pago_Checkout`.

---

## 6. Panel de Administración (perfil admin)

*(No tiene wireframe dedicado; se define aquí, acceso restringido por rol vía RLS.)*

**Gestión de productos (RU-05).** Tabla/lista de productos con acciones Crear, Editar, Eliminar. Formulario de producto: `nombre`, `descripcion`, `precio`, `stock`, `imagen_url`, `activo`.

**Visualización de órdenes (RU-06).** Lista de pedidos pagados con: número de orden, usuario, total, estado y fecha. Solo lectura.

Traza a: Características 5 y 6 · RU-05/RU-06.

---

*Set de variantes elegido para el MVP: Listado A (rejilla 2 columnas) · Detalle A (imagen full-bleed) · Carrito A (lista estándar) · Checkout 3 pasos simplificado. Criterio rector: lo más simple posible, sin inventar campos fuera del modelo de datos.*

# Documento de Contexto Maestro — Proyecto Final de Ingeniería de Software

> **Propósito de este archivo.** Este documento consolida el estado del proyecto tras la Entrega 1 (Especificación y Análisis) y la Entrega 2 (Diseño y Arquitectura), y fija las bases metodológicas, técnicas y de formato para la **Entrega 3 (Producto Final)**. Está diseñado para pegarse o adjuntarse al inicio de cualquier chat nuevo, de modo que el asistente recupere de inmediato todo el contexto y mantenga la coherencia con el trabajo ya realizado. **Cualquier chat que continúe el proyecto debe leer este documento primero y respetar las convenciones aquí definidas.**

---

## 1. Identificación del proyecto

| Campo | Valor |
|---|---|
| Institución | Benemérita Universidad Autónoma de Puebla — Facultad de Ciencias de la Computación |
| Asignatura | Ingeniería de Software |
| NRC | 48148 |
| Docente | López Muñoz Mauro Alberto |
| Integrantes | Tototzintle de la Luz Emiliano · Vázquez Mora Edgar |
| Periodo | Primavera 2026 |
| Proyecto | Plataforma de Comercio Electrónico (E-commerce) |
| Alcance | Iteración 1 (Release 1 — MVP) |

### Marco bibliográfico (obligatorio para todas las entregas)

- **Jacobson, I., Booch, G., & Rumbaugh, J. (1999).** *El Proceso Unificado de Desarrollo de Software.* Addison-Wesley. (Cap. 7, 9).
- **Sommerville, I. (2011).** *Ingeniería de Software* (9ª ed.). Pearson. (Cap. 4, 5).
- Documentos previos del propio proyecto (Entrega 1 y Entrega 2).

Toda decisión metodológica debe poder justificarse citando uno de estos autores. El proyecto sigue un **proceso iterativo e incremental** (Jacobson) y la distinción explícita entre **análisis** (responsabilidades estables, agnóstico a tecnología) y **diseño/implementación** (decisiones concretas) que hacen Jacobson (Cap. 9) y Sommerville (Cap. 5).

---

## 2. Convenciones metodológicas y de redacción

Estas convenciones provienen de la Entrega 1 y deben mantenerse en la Entrega 3.

- **Niveles de abstracción.** Se distingue entre *Requerimientos del Usuario* (lenguaje natural, dirigidos a stakeholders) y *Requerimientos del Sistema* (especificación estructurada, dirigida al equipo de desarrollo).
- **Convenciones lexicales (nivel de obligatoriedad):**
  - *"Deberá / Debe"* (Shall/Must) → requerimiento obligatorio y crítico para la Iteración 1.
  - *"Debería"* (Should) → requerimiento deseable; aporta valor pero no bloquea el núcleo del sistema.
- **Lenguaje Natural Estructurado** (Sommerville, Cap. 4) para especificar funciones del sistema con plantillas: Función, Descripción, Entradas, Salidas, Dependencias, Precondición, Acción, Postcondición, Efectos colaterales.
- **Especificación de casos de uso (Jacobson):** Flujo Básico, Flujos Alternativos (A1, A2…), Excepciones (E1, E2…).
- **Trazabilidad vertical:** cada artefacto (clase, pantalla, prueba, módulo de código) debe poder rastrearse hasta una característica y un requerimiento de la Entrega 1.

---

## 3. Resumen de la Entrega 1 — Especificación y Análisis

### 3.1 Visión y alcance

Sistema de comercio electrónico que digitaliza el ciclo de venta minorista. Sirve como modelo de referencia de buenas prácticas (gestión de sesiones, concurrencia, seguridad transaccional, base de datos relacional), con un núcleo funcional básico en la Iteración 1 que sienta las bases para una arquitectura escalable.

### 3.2 Actores del sistema (filtrados con la técnica de modelado de negocio de Jacobson)

| Actor | Origen (rol de negocio) | Interacción principal |
|---|---|---|
| **Cliente Registrado** | Comprador Minorista | Explorar catálogo, gestionar carrito, ejecutar pago. Registro obligatorio. |
| **Administrador del Sistema** | Gestor de Tienda + Cajero | CRUD del catálogo y visualización de órdenes pagadas. |
| **Pasarela de Pagos** (externo) | Entidades Bancarias | API que recibe el cobro, procesa la transacción y devuelve aprobación/rechazo. |

*Excluidos de la Iteración 1:* Empacador/Repartidor y Proveedores.

### 3.3 Límites del sistema

- **In-scope:** autenticación básica (login/registro), visualización y búsqueda de catálogo, gestión del carrito, cálculo de totales + integración con API de pagos (Sandbox/Mock), panel básico de administración de productos y visualización de órdenes.
- **Out-of-scope:** cálculo de rutas de envío logística, facturación fiscal automatizada, recomendación predictiva, gestión de múltiples bodegas.

### 3.4 Lista de características (Iteración 1 — todas *Incluidas*)

| # | Característica | Prioridad | Coste estimado | Riesgo |
|---|---|---|---|---|
| 1 | Sistema de Autenticación y Registro | Crítico (dependencia arquitectónica) | 2 devs, 15 h-persona | Ordinario |
| 2 | Catálogo Dinámico de Productos | Crítico | 2 devs, 25 h-persona | Ordinario |
| 3 | Gestión del Carrito de Compras | Crítico | 1 dev, 20 h-persona | — |
| 4 | Integración de Pasarela de Pagos (Sandbox) | Crítico | — | — |
| 5 | Panel de Administración (CRUD productos / inventario) | — | — | — |
| 6 | Visualización de Órdenes (Administrador) | — | — | — |

### 3.5 Requerimientos Funcionales del Usuario

- **RU-01 — Autenticación y gestión de cuentas.** Crear cuenta con correo + contraseña e iniciar sesión de forma segura, vinculando historial y carrito.
- **RU-02 — Exploración del catálogo.** Explorar el catálogo mostrando nombre, descripción, precio actualizado y stock por producto.
- **RU-03 — Gestión del carrito.** Añadir, modificar cantidad y eliminar artículos antes de pagar, reflejando el total en tiempo real.
- **RU-04 — Checkout (pago).** Revisar pedido final, capturar datos de tarjeta y procesar el pago vía pasarela externa, confirmando la transacción.
- **RU-05 — Panel de administración de inventario.** Interfaz privada para que el Administrador agregue/edite/elimine productos y ajuste precios y stock.
- **RU-06 — Visualización de órdenes (Administrador).** Lista en tiempo real de pedidos pagados con su estado.

### 3.6 Requerimientos del Sistema (especificación estructurada)

**Función: `Modificar_Cantidad_Carrito` (expande RU-03)**
- *Entradas:* `id_producto` (UUID), `nueva_cantidad` (Entero).
- *Salidas:* `subtotal_producto` (Flotante), `total_carrito` (Flotante), `mensaje_estado` (Cadena).
- *Dependencias:* lectura a `DB_Inventario` para consultar stock en tiempo real.
- *Precondición:* sesión válida + el `id_producto` ya existe en el carrito.
- *Postcondición:* se actualiza la cantidad y los totales matemáticos.
- *Efectos colaterales:* ninguno sobre el inventario físico (no hay reserva de stock en esta fase).

**Función: `Procesar_Pago_Checkout` (expande RU-04)**
- *Entradas:* `token_tarjeta` (Cadena cifrada), `total_carrito` (Flotante), `id_usuario` (UUID).
- *Salidas:* `numero_confirmacion` (Cadena), `estado_transaccion` (Booleano).
- *Dependencias:* API de la Pasarela (ej. Sandbox de Stripe) + escritura a `DB_Pedidos`.
- *Precondición:* carrito no vacío + usuario autenticado + `total_carrito` > 0.00.
- *Acción:* POST seguro a la pasarela; si responde HTTP 200, crea registro en `DB_Pedidos`.
- *Postcondición:* orden en estado "Pagada" vinculada al `id_usuario`.
- *Efectos colaterales (crítico):* si `estado_transaccion == True`, descontar stock en `DB_Inventario` (proceso en segundo plano) y vaciar el carrito.

### 3.7 Requerimientos No Funcionales (taxonomía Sommerville)

**Producto**
- **RNF-PRO-01** (Rendimiento): catálogo y resultados de búsqueda en ≤ **2.0 s** en condiciones normales.
- **RNF-PRO-02** (Disponibilidad): carrito y pagos con **99.9 %** de disponibilidad mensual.
- **RNF-PRO-03** (Integridad): probabilidad de corrupción de datos en checkout = **0 %** (rollback transaccional ante caída).
- **RNF-PRO-04** (Usabilidad): flujo de compra completable en **≤ 4 pasos** sin capacitación previa.

**Organización**
- **RNF-ORG-01** (Estándares de código): versionado obligatorio con **Git** en repositorio remoto; arquitectura **MVC** (separar lógica de negocio e interfaz).
- **RNF-ORG-02** (Operacionales): ejecutarse en navegadores modernos (Chrome, Firefox, Safari, Edge), últimas dos versiones estables.

**Externos**
- **RNF-EXT-01** (Legal / PCI-DSS): **prohibido almacenar datos crudos de tarjetas**; toda transacción se delega vía tokenización a la pasarela externa (ej. Stripe Sandbox).
- **RNF-EXT-02** (Seguridad): contraseñas cifradas con **bcrypt** antes de persistirse; ninguna en texto plano.
- **RNF-EXT-03** (Ético): sin casillas preseleccionadas de forma engañosa; suscripción a boletines requiere **opt-in explícito**.

### 3.8 Arquitectura (Entrega 1) y casos de uso

Arquitectura **Cliente-Servidor de 3 capas**: Presentación (frontend web/móvil) · Lógica de negocio (backend: pedidos, usuarios, pagos) · Datos (BD: usuarios, productos, pedidos).

Casos de uso Jacobson:

- **CU-1 Registrarse** — Flujo básico: acceder a registro → ingresar datos → validar → crear cuenta → confirmar. *A1:* correo ya registrado (solicita otro). *E1:* datos inválidos (muestra error).
- **CU-2 Realizar Pedido** — Flujo básico: iniciar sesión → ver productos → seleccionar → agregar al carrito → confirmar → registrar pedido. *A1:* modificar carrito. *E1:* producto no disponible (notifica).
- **CU-3 Pagar Pedido** — Flujo básico: seleccionar pagar → mostrar total → elegir método → enviar al sistema externo → aprobado → confirmar pedido. *A1:* pago en efectivo / contra entrega (registra pedido sin pago inmediato, estado "Pendiente de pago"). *E1:* pago rechazado (notifica y permite reintentar).

---

## 4. Resumen de la Entrega 2 — Diseño y Arquitectura

### 4.1 Diagrama de clases (nivel de análisis)

Modelado deliberadamente al **nivel de análisis** (responsabilidades, sin firmas de métodos ni tipos concretos) por: etapa del ciclo de vida, flexibilidad ante cambios, independencia del stack y rigor académico (Jacobson Cap. 9 / Sommerville Cap. 5).

| Clase | Estereotipo | Responsabilidades clave | Relaciones |
|---|---|---|---|
| **Usuario** | `«abstract»` | Gestionar sesión, autenticarse, recuperar perfil propio | Superclase de Cliente y Administrador (generalización, Sommerville 5.3.2) |
| **Cliente** | — | Explorar catálogo, gestionar carrito, realizar/consultar pedidos, pagar | Hereda de Usuario; gestiona 1 Carrito |
| **Administrador** | — | CRUD catálogo, consultar órdenes, actualizar estado de pedidos, administrar inventario | Hereda de Usuario; gestiona Producto (dependencia) |
| **Carrito** | — | Agregar/quitar artículos, calcular costo total, verificar stock | Composición con ItemCarrito (1..*); referencia al Cliente |
| **ItemCarrito** | — | Calcular subtotal propio, ajustar cantidad | Parte de Carrito; asociación simple a Producto |
| **Producto** | — | Proveer info al catálogo, controlar inventario, actualizar disponibilidad | Referenciado por ItemCarrito y DetallePedido |
| **Pedido** | — | Registrar orden, actualizar estado, coordinar pago y stock | Compuesto por DetallePedido; usa PasarelaPago |
| **DetallePedido** | — | Conservar precio al momento (snapshot), calcular subtotal del ítem | Parte de Pedido |
| **PasarelaPago** | `«interface»` | Procesar transacción, confirmar/rechazar cobro, notificar resultado | Referencia a API externa |

**Patrón de diseño crítico:** la separación `Pedido` / `DetallePedido` garantiza la **integridad histórica de precios (RNF-PRO-03)**; la `«interface» PasarelaPago` aplica **inversión de dependencias** (se puede cambiar de proveedor de pagos sin tocar la lógica del dominio).

### 4.2 Diagramas de secuencia

Tres diagramas dinámicos (Jacobson Cap. 9) para CU-1 Registrarse, CU-2 Realizar Pedido y CU-3 Pagar Pedido. Cada uno documenta participantes, líneas de vida, barras de activación, mensajes síncronos (flecha sólida) y de retorno (flecha punteada), más flujo básico, alternativo y excepción. Los participantes coinciden con las clases de análisis del 4.1 (trazabilidad vertical).

### 4.3 Diseño de interfaz (wireframes)

Wireframes a **nivel de estructura y flujo** (no mockups de alta fidelidad), **mobile-first a 375px**, justificando el flujo de ≤ 4 pasos por RNF-PRO-04.

| Conjunto de pantallas | Variantes | Traza a |
|---|---|---|
| Product Listing | 3 | Característica 2 / RU-02 |
| Product Detail | 3 | Característica 2 / soporte RU-03 |
| Shopping Cart | 2 | Característica 3 / RU-03 (`Modificar_Cantidad_Carrito`) |
| Checkout Flow | 3 pasos | Característica 4 / RU-04 (`Procesar_Pago_Checkout`) |

---

## 5. Stack tecnológico de referencia (definido en los wireframes)

> El documento de wireframes de la Entrega 2 ya propone un stack concreto. Este es el punto de partida sugerido para la implementación de la Entrega 3.

- **Frontend:** React + Tailwind CSS.
- **Backend / BaaS:** Supabase (autenticación, base de datos PostgreSQL, almacenamiento).
- **Infraestructura:** Google Cloud.
- **Identidad visual:** esquema Black · White · Terracotta (`#c45c2a`); tipografías Caveat (display) y Space Mono (código/metadatos); breakpoint base 375px.

### Puntos a reconciliar al iniciar la Entrega 3 (decisiones explícitas a documentar)

1. **MVC vs. componentes (RNF-ORG-01).** React + Supabase no es MVC clásico. Decidir si se cumple el espíritu de ORG-01 mediante separación capas/componentes/servicios, o si se adopta un backend MVC explícito (ej. Node/Express). **Documentar la justificación.**
2. **bcrypt (RNF-EXT-02).** Supabase Auth gestiona el hashing internamente; verificar que el algoritmo cumple el requerimiento o implementar bcrypt explícitamente si el backend es propio.
3. **Pasarela de pagos (RNF-EXT-01).** Confirmar uso de Sandbox (ej. Stripe) con tokenización; nunca persistir datos crudos de tarjeta.
4. **Rollback transaccional (RNF-PRO-03).** Definir cómo se garantiza atomicidad pago + descuento de stock + vaciado de carrito.

---

## 6. Matriz de trazabilidad consolidada

| Característica | RU | Clases de análisis | CU | Pantallas | Spec estructurada |
|---|---|---|---|---|---|
| 1. Autenticación | RU-01, RU-05 | Usuario, Cliente, Administrador | CU-1 | Login/Registro | — |
| 2. Catálogo | RU-02, RU-05, RU-06 | Producto | CU-2 | Product Listing, Product Detail | — |
| 3. Carrito | RU-03 | Carrito, ItemCarrito | CU-2 (A1) | Shopping Cart | `Modificar_Cantidad_Carrito` |
| 4. Pasarela de pagos | RU-04, RU-06 | Pedido, DetallePedido, PasarelaPago | CU-3 | Checkout Flow | `Procesar_Pago_Checkout` |
| 5. Panel admin | RU-05 | Administrador, Producto | — | (admin) | — |
| 6. Órdenes admin | RU-06 | Administrador, Pedido | — | (admin) | — |

---

## 7. Entrega 3 — Producto Final (alcance y entregables)

La tercera entrega cierra el ciclo: convierte el análisis y el diseño en un **producto funcional verificado y documentado**. Consta de cuatro entregables principales.

### 7.1 Código fuente funcional
- Implementa las **6 características** del MVP respetando la trazabilidad de la sección 6.
- Versionado con **Git** (RNF-ORG-01); estructura de carpetas que evidencie separación de responsabilidades.
- Cumple RNF-EXT-01/02/03 (no almacenar tarjetas, hashing de contraseñas, opt-in).
- Las clases de análisis del 4.1 se convierten ahora en **clases/módulos de diseño** con métodos y tipos concretos; documentar dónde el código se desvía del modelo de análisis y por qué (es esperado y válido según Jacobson).

### 7.2 Plan de pruebas
- Estrategia de pruebas alineada a Sommerville (Cap. de pruebas/verificación): niveles (unitarias, integración, sistema), criterios de entrada/salida, entorno y datos de prueba.
- **Casos de prueba derivados de los casos de uso y sus flujos:** cada flujo básico, alternativo (A1) y excepción (E1) de CU-1, CU-2 y CU-3 debe tener al menos un caso de prueba.
- Casos derivados de las especificaciones estructuradas (validar precondiciones, postcondiciones y efectos colaterales de `Modificar_Cantidad_Carrito` y `Procesar_Pago_Checkout`).
- Verificación de RNF medibles (ej. tiempo de respuesta ≤ 2.0 s; flujo ≤ 4 pasos).

### 7.3 Reporte de ejecución de pruebas unitarias
- Resultados de ejecutar las pruebas unitarias del código (framework a definir según stack, p. ej. Vitest/Jest para React).
- Tabla por caso: ID, descripción, entrada, resultado esperado, resultado obtenido, estado (PASA/FALLA), requerimiento trazado.
- Resumen: total de pruebas, pasadas/falladas, cobertura aproximada y defectos detectados con su tratamiento.

### 7.4 Manual de usuario
- Dirigido a los dos perfiles: **Cliente** y **Administrador**.
- Estructurado siguiendo los flujos de los casos de uso (Jacobson señala que un flujo de sucesos puede describirse como una sección del manual de usuario).
- Capturas o referencias a las pantallas de los wireframes; pasos para registro, exploración, carrito, checkout y administración.

---

## 8. Convenciones de formato del documento (para mantener consistencia)

Las entregas anteriores comparten una estructura formal que la Entrega 3 debe respetar:

1. **Portada** con: BUAP · FCC · Asignatura · NRC 48148 · Docente · "ACTIVIDAD / ENTREGA TRES: PRODUCTO FINAL" · Integrantes · Periodo Primavera 2026.
2. **Índice / tabla de contenidos.**
3. **Cuerpo** redactado en prosa técnica formal, con justificaciones citando a Jacobson y Sommerville donde corresponda.
4. **Figuras numeradas** con pie ("Figura N. …").
5. **Tablas de trazabilidad** que conecten cada artefacto con requerimientos/características.
6. **Conclusión** que sintetice el cumplimiento metodológico.
7. **Referencias bibliográficas** (las tres fuentes de la sección 1.1, ampliando con las que se usen para pruebas/implementación).

Estilo de redacción: tono académico, español formal, uso normativo de "deberá/debería", trazabilidad explícita y distinción análisis/diseño cuando sea pertinente.

---

## 9. Cómo usar este documento en un chat nuevo

1. Adjuntar o pegar este archivo al inicio de la conversación.
2. Indicar al asistente: *"Actúa como experto en Ingeniería de Software; este es el contexto consolidado de mi proyecto (Entregas 1 y 2). Vamos a trabajar la Entrega 3."*
3. Especificar cuál de los cuatro entregables de la sección 7 se abordará en ese chat (código, plan de pruebas, reporte de pruebas o manual).
4. El asistente debe respetar: el stack de la sección 5, la trazabilidad de la sección 6, las convenciones de las secciones 2 y 8, y citar a Jacobson/Sommerville en las justificaciones.

---

*Estado del proyecto al generar este documento: Entrega 1 (Especificación y Análisis) y Entrega 2 (Diseño y Arquitectura) completadas. Pendiente: Entrega 3 (Producto Final) — código fuente funcional, plan de pruebas, reporte de pruebas unitarias y manual de usuario.*

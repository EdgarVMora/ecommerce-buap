// Punto único de inyección de la pasarela de pagos para la app.
// Cambiar aquí cuando se sustituya el mock por un proveedor real.

import { MockGateway } from './MockGateway.js'

export const pasarelaPagos = new MockGateway()

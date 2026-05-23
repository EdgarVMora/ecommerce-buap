// MockGateway · stub (Jacobson Cap. 10.3.2.1) para el MVP.
// Simula el cobro sin tocar ningún proveedor real. Cumple RNF-EXT-01:
// no almacena ni transmite datos de tarjeta.
//
// Reglas de simulación (determinísticas para pruebas):
//   - Si el número de tarjeta termina en "0000" → pago rechazado (E1).
//   - En cualquier otro caso → pago aprobado.
//   - Genera numeroConfirmacion con prefijo MOCK-.

import { PaymentGateway } from './PaymentGateway.js'

function generarNumeroConfirmacion() {
  return (
    'MOCK-' + Math.random().toString(36).slice(2, 10).toUpperCase()
  )
}

export class MockGateway extends PaymentGateway {
  async procesarPago({ token, total, idUsuario }) {
    if (!token || total <= 0 || !idUsuario) {
      return {
        estadoTransaccion: false,
        numeroConfirmacion: null,
        mensaje: 'Datos de pago inválidos.',
      }
    }
    if (token.endsWith('0000')) {
      return {
        estadoTransaccion: false,
        numeroConfirmacion: null,
        mensaje: 'Pago rechazado por el emisor.',
      }
    }
    return {
      estadoTransaccion: true,
      numeroConfirmacion: generarNumeroConfirmacion(),
      mensaje: 'Pago aprobado.',
    }
  }
}

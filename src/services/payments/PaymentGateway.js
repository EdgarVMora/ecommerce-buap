// «interface» PaymentGateway · espejo de la clase de análisis PasarelaPago.
// Contrato del cobro. Cualquier implementación (mock o real) debe respetarlo.
//
// procesarPago({ token, total, idUsuario }) → Promise<{
//   estadoTransaccion: boolean,
//   numeroConfirmacion: string | null,
//   mensaje: string,
// }>
//
// La aplicación inyecta la implementación concreta vía services/payments/index.js.
// Para sustituir el mock por Stripe (etapa post-MVP) basta con crear
// StripeGateway.js que cumpla este contrato y cambiar la exportación.

export class PaymentGateway {
  async procesarPago(_entrada) {
    throw new Error('procesarPago debe implementarse en la subclase.')
  }
}

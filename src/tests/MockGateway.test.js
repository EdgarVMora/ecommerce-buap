// Implementa: CP-31, CP-32, CP-33 (plan_de_pruebas.md §7.4)
// Característica 4 · stub de PasarelaPago · CU-3 (verificación del gateway).

import { describe, it, expect } from 'vitest'
import { MockGateway } from '../services/payments/MockGateway.js'

const gateway = new MockGateway()

describe('MockGateway · stub de PasarelaPago', () => {
  it('CP-31 · Aprueba la transacción con datos válidos y devuelve numeroConfirmacion', async () => {
    const r = await gateway.procesarPago({
      token: '4242424242424242',
      total: 100,
      idUsuario: 'u1',
    })
    expect(r.estadoTransaccion).toBe(true)
    expect(r.numeroConfirmacion).toMatch(/^MOCK-/)
  })

  it('CP-32 · CU-3 E1 — rechaza tarjetas que terminan en 0000', async () => {
    const r = await gateway.procesarPago({
      token: '4242424242420000',
      total: 100,
      idUsuario: 'u1',
    })
    expect(r.estadoTransaccion).toBe(false)
    expect(r.numeroConfirmacion).toBeNull()
    expect(r.mensaje).toMatch(/rechazado/i)
  })

  it('CP-33 · Rechaza datos inválidos (token vacío, total no positivo, sin usuario)', async () => {
    const sinToken = await gateway.procesarPago({ token: '', total: 50, idUsuario: 'u1' })
    const totalCero = await gateway.procesarPago({ token: '4242', total: 0, idUsuario: 'u1' })
    const sinUsuario = await gateway.procesarPago({ token: '4242', total: 50, idUsuario: '' })
    expect(sinToken.estadoTransaccion).toBe(false)
    expect(totalCero.estadoTransaccion).toBe(false)
    expect(sinUsuario.estadoTransaccion).toBe(false)
  })
})

// Implementa: CP-26, CP-27, CP-28, CP-29, CP-30 (plan_de_pruebas.md §7.4)
// Característica 4 · CU-3 Pagar Pedido · RU-04 + spec Procesar_Pago_Checkout.
// Cubre: postcondición (pedido pagada vinculado al usuario), efecto colateral
// (vaciar el carrito), A1 (efectivo → pedido pendiente) y E1 (pago rechazado).

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'

const usuarioMock = { id: 'u-1', email: 'a@b.com' }
const itemsMock = [
  { id: 'p1', nombre: 'Blazer', precio: 100, cantidad: 2, stock_disponible: 5, imagen_url: null },
]
const totalMock = 200

const vaciarSpy = vi.fn()

vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: () => ({ usuario: usuarioMock }),
}))

vi.mock('../context/CartContext.jsx', () => ({
  useCart: () => ({ items: itemsMock, total: totalMock, vaciar: vaciarSpy }),
}))

vi.mock('../services/payments/index.js', () => ({
  pasarelaPagos: { procesarPago: vi.fn() },
}))

vi.mock('../services/pedidoService.js', () => ({
  crearPedido: vi.fn(),
}))

import { pasarelaPagos } from '../services/payments/index.js'
import { crearPedido } from '../services/pedidoService.js'
import { useCheckout } from '../hooks/useCheckout.js'

beforeEach(() => {
  vi.clearAllMocks()
})

describe('useCheckout · CU-3', () => {
  it('CP-26 · CU-3 flujo básico — tarjeta aprobada crea pedido en estado "pagada"', async () => {
    pasarelaPagos.procesarPago.mockResolvedValue({
      estadoTransaccion: true,
      numeroConfirmacion: 'MOCK-ABC',
      mensaje: 'OK',
    })
    crearPedido.mockResolvedValue({
      pedido: {
        id: 'pe-1',
        estado: 'pagada',
        total: totalMock,
        numero_confirmacion: 'MOCK-ABC',
      },
    })

    const { result } = renderHook(() => useCheckout())
    await act(async () => {
      await result.current.pagarConTarjeta({ tokenTarjeta: '4242424242424242' })
    })

    await waitFor(() => expect(result.current.estado).toBe('exito'))
    expect(crearPedido).toHaveBeenCalledWith({
      idUsuario: usuarioMock.id,
      items: itemsMock,
      total: totalMock,
      estado: 'pagada',
      numeroConfirmacion: 'MOCK-ABC',
    })
    expect(result.current.pedido.numero_confirmacion).toBe('MOCK-ABC')
  })

  it('CP-27 · Spec PPC efecto colateral — tras pago aprobado se invoca vaciar() del carrito', async () => {
    pasarelaPagos.procesarPago.mockResolvedValue({
      estadoTransaccion: true,
      numeroConfirmacion: 'MOCK-XYZ',
      mensaje: 'OK',
    })
    crearPedido.mockResolvedValue({
      pedido: {
        id: 'pe-2',
        estado: 'pagada',
        total: totalMock,
        numero_confirmacion: 'MOCK-XYZ',
      },
    })

    const { result } = renderHook(() => useCheckout())
    await act(async () => {
      await result.current.pagarConTarjeta({ tokenTarjeta: '4242424242424242' })
    })

    await waitFor(() => expect(result.current.estado).toBe('exito'))
    expect(vaciarSpy).toHaveBeenCalledTimes(1)
  })

  it('CP-28 · CU-3 E1 — pago rechazado no crea pedido ni vacía el carrito', async () => {
    pasarelaPagos.procesarPago.mockResolvedValue({
      estadoTransaccion: false,
      numeroConfirmacion: null,
      mensaje: 'Pago rechazado por el emisor.',
    })

    const { result } = renderHook(() => useCheckout())
    await act(async () => {
      await result.current.pagarConTarjeta({ tokenTarjeta: '4242424242420000' })
    })

    await waitFor(() => expect(result.current.estado).toBe('error'))
    expect(crearPedido).not.toHaveBeenCalled()
    expect(vaciarSpy).not.toHaveBeenCalled()
    expect(result.current.error.mensaje).toMatch(/rechazado/i)
  })

  it('CP-29 · CU-3 A1 — efectivo crea pedido "pendiente" sin invocar la pasarela', async () => {
    crearPedido.mockResolvedValue({
      pedido: { id: 'pe-3', estado: 'pendiente', total: totalMock, numero_confirmacion: null },
    })

    const { result } = renderHook(() => useCheckout())
    await act(async () => {
      await result.current.pagarConEfectivo()
    })

    await waitFor(() => expect(result.current.estado).toBe('exito'))
    expect(pasarelaPagos.procesarPago).not.toHaveBeenCalled()
    expect(crearPedido).toHaveBeenCalledWith(
      expect.objectContaining({ estado: 'pendiente', numeroConfirmacion: null }),
    )
    expect(vaciarSpy).toHaveBeenCalled()
    expect(result.current.pedido.estado).toBe('pendiente')
  })

  it('CP-30 · Reintentar limpia el estado de error', async () => {
    pasarelaPagos.procesarPago.mockResolvedValue({
      estadoTransaccion: false,
      numeroConfirmacion: null,
      mensaje: 'Pago rechazado.',
    })

    const { result } = renderHook(() => useCheckout())
    await act(async () => {
      await result.current.pagarConTarjeta({ tokenTarjeta: '4242424242420000' })
    })
    expect(result.current.estado).toBe('error')

    act(() => result.current.reintentar())
    expect(result.current.estado).toBe('idle')
    expect(result.current.error).toBeNull()
  })
})

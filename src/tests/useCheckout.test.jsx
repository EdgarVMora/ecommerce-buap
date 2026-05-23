// Pruebas CU-3 · spec Procesar_Pago_Checkout y casos A1/E1.
// Mockean AuthContext, CartContext, pasarela y pedidoService; verifican que
// useCheckout respete precondiciones, flujo básico, A1 (efectivo) y E1
// (pago rechazado).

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
  it('flujo básico (tarjeta aprobada): crea pedido pagada, vacía el carrito y deja estado exito', async () => {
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
    expect(vaciarSpy).toHaveBeenCalled()
    expect(result.current.pedido.numero_confirmacion).toBe('MOCK-ABC')
  })

  it('E1 — pago rechazado: no crea pedido ni vacía el carrito', async () => {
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

  it('A1 — efectivo: crea pedido pendiente sin invocar la pasarela', async () => {
    crearPedido.mockResolvedValue({
      pedido: { id: 'pe-2', estado: 'pendiente', total: totalMock, numero_confirmacion: null },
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

  it('reintentar limpia el estado de error', async () => {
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

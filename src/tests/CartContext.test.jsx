// Implementa: CP-12, CP-13, CP-14, CP-15, CP-16, CP-17, CP-18, CP-19, CP-20
// (plan_de_pruebas.md §7.3)
// Característica 3 · CU-2 A1 · RU-03 + spec Modificar_Cantidad_Carrito.

import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { CartProvider, useCart } from '../context/CartContext.jsx'

const PRODUCTO = {
  id: 'p1',
  nombre: 'Blazer de Lino',
  precio: 100,
  stock: 5,
  imagen_url: null,
}

const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>

beforeEach(() => {
  window.localStorage.clear()
})

describe('CartContext · agregar', () => {
  it('CP-12 · Agrega un producto nuevo y calcula totales', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => {
      result.current.agregar({ producto: PRODUCTO, cantidad: 2 })
    })
    expect(result.current.items).toHaveLength(1)
    expect(result.current.items[0].cantidad).toBe(2)
    expect(result.current.total).toBe(200)
    expect(result.current.totalItems).toBe(2)
  })

  it('CP-13 · Incrementa la cantidad si el producto ya existe', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => result.current.agregar({ producto: PRODUCTO, cantidad: 1 }))
    act(() => result.current.agregar({ producto: PRODUCTO, cantidad: 2 }))
    expect(result.current.items).toHaveLength(1)
    expect(result.current.items[0].cantidad).toBe(3)
  })

  it('CP-14 · Agregar no excede el stock disponible (partición "sobre el tope")', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    let respuesta
    act(() => {
      respuesta = result.current.agregar({ producto: PRODUCTO, cantidad: 99 })
    })
    expect(result.current.items[0].cantidad).toBe(PRODUCTO.stock)
    expect(respuesta.ok).toBe(true)
  })
})

describe('CartContext · Modificar_Cantidad_Carrito (spec estructurada)', () => {
  it('CP-15 · Postcondición — actualiza cantidad y devuelve subtotal/total correctos', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => result.current.agregar({ producto: PRODUCTO, cantidad: 1 }))

    let salida
    act(() => {
      salida = result.current.modificarCantidad(PRODUCTO.id, 3)
    })

    expect(salida.mensaje_estado).toBe('OK')
    expect(salida.subtotal_producto).toBe(300)
    expect(salida.total_carrito).toBe(300)
    expect(result.current.items[0].cantidad).toBe(3)
  })

  it('CP-16 · Efecto colateral — nueva_cantidad ≤ 0 elimina la línea', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => result.current.agregar({ producto: PRODUCTO, cantidad: 2 }))

    let salida
    act(() => {
      salida = result.current.modificarCantidad(PRODUCTO.id, 0)
    })

    expect(salida.mensaje_estado).toMatch(/eliminado/i)
    expect(salida.total_carrito).toBe(0)
    expect(result.current.items).toHaveLength(0)
  })

  it('CP-17 · Validación de stock — nueva_cantidad > stock_disponible no muta el estado', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => result.current.agregar({ producto: PRODUCTO, cantidad: 2 }))

    let salida
    act(() => {
      salida = result.current.modificarCantidad(PRODUCTO.id, 99)
    })

    expect(salida.mensaje_estado).toMatch(/stock insuficiente/i)
    expect(result.current.items[0].cantidad).toBe(2)
  })
})

describe('CartContext · eliminar y vaciar', () => {
  it('CP-18 · Eliminar quita la línea desde la API del contexto', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => result.current.agregar({ producto: PRODUCTO, cantidad: 1 }))
    act(() => result.current.eliminar(PRODUCTO.id))
    expect(result.current.items).toHaveLength(0)
  })

  it('CP-19 · Vaciar deja el carrito en cero', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => result.current.agregar({ producto: PRODUCTO, cantidad: 2 }))
    act(() => result.current.vaciar())
    expect(result.current.items).toHaveLength(0)
    expect(result.current.total).toBe(0)
  })
})

describe('CartContext · persistencia localStorage', () => {
  it('CP-20 · Rehidrata el carrito desde localStorage al montar', () => {
    window.localStorage.setItem(
      'carrito-buap-v1',
      JSON.stringify([
        {
          id: 'p1',
          nombre: 'Persistido',
          precio: 50,
          stock_disponible: 10,
          cantidad: 2,
          imagen_url: null,
        },
      ]),
    )
    const { result } = renderHook(() => useCart(), { wrapper })
    expect(result.current.items).toHaveLength(1)
    expect(result.current.total).toBe(100)
  })
})

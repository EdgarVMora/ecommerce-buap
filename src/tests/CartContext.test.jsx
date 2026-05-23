// Pruebas Característica 3 · CartContext.
// Verifica de forma directa la especificación estructurada
// Modificar_Cantidad_Carrito (Entrega 1, sec 3.6):
//   precondición: id_producto ya existe en el carrito
//   postcondición: cantidad y totales actualizados
//   efectos colaterales: ninguno sobre stock físico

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
  it('agrega un producto nuevo y calcula totales', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => {
      result.current.agregar({ producto: PRODUCTO, cantidad: 2 })
    })
    expect(result.current.items).toHaveLength(1)
    expect(result.current.items[0].cantidad).toBe(2)
    expect(result.current.total).toBe(200)
    expect(result.current.totalItems).toBe(2)
  })

  it('incrementa la cantidad si el producto ya existe', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => result.current.agregar({ producto: PRODUCTO, cantidad: 1 }))
    act(() => result.current.agregar({ producto: PRODUCTO, cantidad: 2 }))
    expect(result.current.items).toHaveLength(1)
    expect(result.current.items[0].cantidad).toBe(3)
  })

  it('no excede el stock disponible', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    let respuesta
    act(() => {
      respuesta = result.current.agregar({ producto: PRODUCTO, cantidad: 99 })
    })
    expect(result.current.items[0].cantidad).toBe(PRODUCTO.stock)
    expect(respuesta.ok).toBe(true)
  })
})

describe('CartContext · Modificar_Cantidad_Carrito (spec)', () => {
  it('postcondición: actualiza la cantidad y devuelve totales correctos', () => {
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

  it('cantidad <= 0 elimina la línea y reporta el cambio', () => {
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

  it('rechaza nueva_cantidad mayor al stock y deja el carrito intacto', () => {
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
  it('eliminar quita la línea', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => result.current.agregar({ producto: PRODUCTO, cantidad: 1 }))
    act(() => result.current.eliminar(PRODUCTO.id))
    expect(result.current.items).toHaveLength(0)
  })

  it('vaciar deja el carrito en cero', () => {
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => result.current.agregar({ producto: PRODUCTO, cantidad: 2 }))
    act(() => result.current.vaciar())
    expect(result.current.items).toHaveLength(0)
    expect(result.current.total).toBe(0)
  })
})

describe('CartContext · persistencia localStorage', () => {
  it('rehidrata el carrito desde localStorage al montar', () => {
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

// Controlador · Característica 3 (Carrito) · CU-2 A1
// Implementa el carrito como estado de cliente (CartContext + localStorage).
// Cubre la especificación estructurada Modificar_Cantidad_Carrito
// (Entrega 1) con la firma:
//   entradas:  id_producto, nueva_cantidad
//   salidas:   subtotal_producto, total_carrito, mensaje_estado
//
// El snapshot de nombre/precio al momento de agregar es paralelo al snapshot
// que hace detalle_pedido en la BD (RNF-PRO-03).

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

const CLAVE_STORAGE = 'carrito-buap-v1'
const CartContext = createContext(null)

function leerCarritoLocal() {
  try {
    const raw = window.localStorage.getItem(CLAVE_STORAGE)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function guardarCarritoLocal(items) {
  try {
    window.localStorage.setItem(CLAVE_STORAGE, JSON.stringify(items))
  } catch {
    /* ignora cuotas / modo privado */
  }
}

function calcularTotal(items) {
  return items.reduce((acc, it) => acc + it.precio * it.cantidad, 0)
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => leerCarritoLocal())
  const itemsRef = useRef(items)

  useEffect(() => {
    itemsRef.current = items
    guardarCarritoLocal(items)
  }, [items])

  const agregar = useCallback(({ producto, cantidad = 1 }) => {
    const actual = itemsRef.current
    const existente = actual.find((it) => it.id === producto.id)
    const cantidadActual = existente?.cantidad ?? 0
    const cantidadDeseada = cantidadActual + cantidad
    const cantidadFinal = Math.min(cantidadDeseada, producto.stock)

    if (cantidadFinal === cantidadActual) {
      return { ok: false, mensaje: 'Stock insuficiente.' }
    }

    const siguiente = existente
      ? actual.map((it) =>
          it.id === producto.id ? { ...it, cantidad: cantidadFinal } : it,
        )
      : [
          ...actual,
          {
            id: producto.id,
            nombre: producto.nombre,
            precio: Number(producto.precio),
            imagen_url: producto.imagen_url ?? null,
            stock_disponible: producto.stock,
            cantidad: cantidadFinal,
          },
        ]

    setItems(siguiente)
    return { ok: true, mensaje: 'Producto agregado al carrito.' }
  }, [])

  // Implementación literal de Modificar_Cantidad_Carrito (Entrega 1, sec 3.6).
  const modificarCantidad = useCallback((id_producto, nueva_cantidad) => {
    const actual = itemsRef.current
    const item = actual.find((it) => it.id === id_producto)

    if (!item) {
      return {
        mensaje_estado: 'El producto no está en el carrito.',
        subtotal_producto: 0,
        total_carrito: calcularTotal(actual),
      }
    }

    if (nueva_cantidad <= 0) {
      const siguiente = actual.filter((it) => it.id !== id_producto)
      setItems(siguiente)
      return {
        mensaje_estado: 'Producto eliminado del carrito.',
        subtotal_producto: 0,
        total_carrito: calcularTotal(siguiente),
      }
    }

    if (nueva_cantidad > item.stock_disponible) {
      return {
        mensaje_estado: 'Stock insuficiente.',
        subtotal_producto: item.precio * item.cantidad,
        total_carrito: calcularTotal(actual),
      }
    }

    const siguiente = actual.map((it) =>
      it.id === id_producto ? { ...it, cantidad: nueva_cantidad } : it,
    )
    setItems(siguiente)
    const subtotal = item.precio * nueva_cantidad
    return {
      mensaje_estado: 'OK',
      subtotal_producto: subtotal,
      total_carrito: calcularTotal(siguiente),
    }
  }, [])

  const eliminar = useCallback((id_producto) => {
    setItems(itemsRef.current.filter((it) => it.id !== id_producto))
  }, [])

  const vaciar = useCallback(() => setItems([]), [])

  const total = useMemo(() => calcularTotal(items), [items])
  const totalItems = useMemo(
    () => items.reduce((acc, it) => acc + it.cantidad, 0),
    [items],
  )

  return (
    <CartContext.Provider
      value={{
        items,
        total,
        totalItems,
        agregar,
        modificarCantidad,
        eliminar,
        vaciar,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart debe usarse dentro de <CartProvider>')
  return ctx
}

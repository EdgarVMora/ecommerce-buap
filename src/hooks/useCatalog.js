// Controlador · Característica 2 (Catálogo) · CU-2
// Expone el catálogo y el detalle a la Vista. La Vista no toca el Modelo.

import { useEffect, useMemo, useState } from 'react'
import {
  listarProductos,
  obtenerProducto,
} from '../services/productoService.js'

export function useCatalog() {
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [query, setQuery] = useState('')

  useEffect(() => {
    let activo = true
    listarProductos().then((resultado) => {
      if (!activo) return
      if (resultado.error) setError(resultado.error.mensaje)
      else setProductos(resultado.productos)
      setCargando(false)
    })
    return () => {
      activo = false
    }
  }, [])

  const productosFiltrados = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return productos
    return productos.filter((p) => p.nombre.toLowerCase().includes(q))
  }, [productos, query])

  return {
    productos: productosFiltrados,
    total: productos.length,
    cargando,
    error,
    query,
    setQuery,
  }
}

export function useProducto(id) {
  const [producto, setProducto] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!id) return
    let activo = true
    setCargando(true)
    setError(null)
    obtenerProducto(id).then((resultado) => {
      if (!activo) return
      if (resultado.error) setError(resultado.error.mensaje)
      else setProducto(resultado.producto)
      setCargando(false)
    })
    return () => {
      activo = false
    }
  }, [id])

  return { producto, cargando, error }
}

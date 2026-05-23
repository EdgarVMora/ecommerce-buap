import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  cambiarEstadoProducto,
  listarTodosProductos,
} from '../../services/productoService.js'
import { formatearPrecio } from '../../lib/formato.js'

export default function AdminProductos() {
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [accionEnCurso, setAccionEnCurso] = useState(null)

  const cargar = useCallback(async () => {
    setCargando(true)
    const resultado = await listarTodosProductos()
    if (resultado.error) setError(resultado.error.mensaje)
    else setProductos(resultado.productos)
    setCargando(false)
  }, [])

  useEffect(() => {
    cargar()
  }, [cargar])

  async function alternarEstado(producto) {
    setAccionEnCurso(producto.id)
    const resultado = await cambiarEstadoProducto(producto.id, !producto.activo)
    setAccionEnCurso(null)
    if (resultado.error) {
      setError(resultado.error.mensaje)
      return
    }
    setProductos((actual) =>
      actual.map((p) => (p.id === producto.id ? resultado.producto : p)),
    )
  }

  return (
    <section className="px-4 pt-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Productos</h1>
        <Link
          to="/admin/productos/nuevo"
          className="rounded bg-[#c45c2a] px-3 py-1.5 text-sm font-semibold text-white"
        >
          + Nuevo
        </Link>
      </header>

      {error && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {error}
        </p>
      )}

      {cargando ? (
        <p className="mt-6 text-neutral-600" role="status">
          Cargando…
        </p>
      ) : productos.length === 0 ? (
        <p className="mt-6 text-neutral-600">No hay productos registrados.</p>
      ) : (
        <ul className="mt-4 divide-y divide-neutral-200">
          {productos.map((p) => (
            <li key={p.id} className="flex gap-3 py-4">
              {p.imagen_url ? (
                <img
                  src={p.imagen_url}
                  alt={p.nombre}
                  className="h-14 w-14 rounded object-cover"
                />
              ) : (
                <div
                  className="h-14 w-14 rounded bg-neutral-100"
                  aria-hidden="true"
                />
              )}
              <div className="flex-1">
                <p className="text-sm font-medium">{p.nombre}</p>
                <p className="text-xs text-neutral-500">
                  {formatearPrecio(p.precio)} · stock {p.stock} ·{' '}
                  <span
                    className={
                      p.activo ? 'text-green-700' : 'text-neutral-500'
                    }
                  >
                    {p.activo ? 'activo' : 'inactivo'}
                  </span>
                </p>
                <div className="mt-2 flex gap-3 text-xs">
                  <Link
                    to={`/admin/productos/${p.id}/editar`}
                    className="text-[#c45c2a] underline"
                  >
                    Editar
                  </Link>
                  <button
                    type="button"
                    onClick={() => alternarEstado(p)}
                    disabled={accionEnCurso === p.id}
                    className="text-neutral-600 underline disabled:opacity-50"
                  >
                    {p.activo ? 'Desactivar' : 'Activar'}
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

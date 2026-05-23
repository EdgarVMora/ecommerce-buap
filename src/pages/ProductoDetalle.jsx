import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useProducto } from '../hooks/useCatalog.js'
import { useCart } from '../context/CartContext.jsx'
import { formatearPrecio } from '../lib/formato.js'

export default function ProductoDetalle() {
  const { id } = useParams()
  const { producto, cargando, error } = useProducto(id)
  const { agregar } = useCart()
  const [mensaje, setMensaje] = useState(null)

  if (cargando) {
    return (
      <p className="px-4 pt-6 text-neutral-600" role="status">
        Cargando producto…
      </p>
    )
  }

  if (error) {
    return (
      <section className="px-4 pt-6">
        <Link to="/explorar" className="text-sm text-[#c45c2a] underline">
          ← Volver al catálogo
        </Link>
        <p className="mt-4 text-red-600" role="alert">
          {error}
        </p>
      </section>
    )
  }

  if (!producto) return null

  const agotado = producto.stock <= 0

  function manejarAgregar() {
    const resultado = agregar({ producto, cantidad: 1 })
    setMensaje(resultado.mensaje)
  }

  return (
    <section>
      <div className="px-4 pt-4">
        <Link
          to="/explorar"
          aria-label="Volver al catálogo"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-lg"
        >
          ←
        </Link>
      </div>

      {producto.imagen_url ? (
        <img
          src={producto.imagen_url}
          alt={producto.nombre}
          className="mt-2 aspect-square w-full object-cover"
        />
      ) : (
        <div
          className="mt-2 aspect-square w-full bg-neutral-100"
          aria-hidden="true"
        />
      )}

      <div className="space-y-3 px-4 pt-4">
        <h1 className="text-2xl font-semibold">{producto.nombre}</h1>
        <p className="text-xl font-semibold text-[#c45c2a]">
          {formatearPrecio(producto.precio)}
        </p>
        {producto.descripcion && (
          <p className="text-sm leading-relaxed text-neutral-700">
            {producto.descripcion}
          </p>
        )}
        <p className="text-sm">
          {agotado ? (
            <span className="font-medium text-red-600">Agotado</span>
          ) : (
            <span className="text-neutral-600">
              Stock disponible: {producto.stock}
            </span>
          )}
        </p>

        <button
          type="button"
          onClick={manejarAgregar}
          disabled={agotado}
          className="mt-2 w-full rounded bg-[#c45c2a] py-3 font-semibold text-white disabled:opacity-60"
        >
          {agotado ? 'Agotado' : 'Agregar al carrito'}
        </button>

        {mensaje && (
          <p role="status" className="text-sm text-neutral-700">
            {mensaje}
          </p>
        )}
      </div>
    </section>
  )
}

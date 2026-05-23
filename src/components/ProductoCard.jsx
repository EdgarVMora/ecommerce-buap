import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { formatearPrecio } from '../lib/formato.js'

export default function ProductoCard({ producto }) {
  const { agregar } = useCart()
  const agotado = producto.stock <= 0

  function manejarAgregar(evento) {
    evento.preventDefault()
    evento.stopPropagation()
    agregar({ producto, cantidad: 1 })
  }

  return (
    <Link
      to={`/producto/${producto.id}`}
      className="block overflow-hidden rounded-lg border border-neutral-200 bg-white"
    >
      <article>
        {producto.imagen_url ? (
          <img
            src={producto.imagen_url}
            alt={producto.nombre}
            className="aspect-square w-full object-cover"
          />
        ) : (
          <div className="aspect-square w-full bg-neutral-100" aria-hidden="true" />
        )}
        <div className="space-y-1 p-2.5">
          <h3 className="line-clamp-2 text-sm font-medium">{producto.nombre}</h3>
          <p className="text-sm font-semibold">{formatearPrecio(producto.precio)}</p>
          {agotado ? (
            <p className="text-xs font-medium text-red-600">Agotado</p>
          ) : (
            <button
              type="button"
              onClick={manejarAgregar}
              aria-label={`Agregar ${producto.nombre} al carrito`}
              className="mt-1 w-full rounded bg-[#c45c2a] py-1.5 text-xs font-semibold text-white"
            >
              + Carrito
            </button>
          )}
        </div>
      </article>
    </Link>
  )
}

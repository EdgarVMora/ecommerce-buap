import { Link } from 'react-router-dom'
import { formatearPrecio } from '../lib/formato.js'

export default function ProductoCard({ producto }) {
  const agotado = producto.stock <= 0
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
          {agotado && (
            <p className="text-xs font-medium text-red-600">Agotado</p>
          )}
        </div>
      </article>
    </Link>
  )
}

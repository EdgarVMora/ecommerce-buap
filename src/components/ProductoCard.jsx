import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { formatearPrecio } from '../lib/formato.js'
import ImagenProducto from './ImagenProducto.jsx'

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
      className="group block overflow-hidden rounded-lg border border-neutral-200 bg-white transition hover:shadow-md"
    >
      <article>
        <div className="relative overflow-hidden">
          <ImagenProducto
            src={producto.imagen_url}
            alt={producto.nombre}
            className="aspect-square w-full object-cover transition duration-500 group-hover:scale-105"
          />
          {agotado && (
            <span className="absolute left-2 top-2 rounded bg-white/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-red-600">
              Agotado
            </span>
          )}
        </div>
        <div className="space-y-1.5 p-3">
          <h3 className="line-clamp-2 text-sm font-medium">{producto.nombre}</h3>
          <p className="text-base font-semibold">{formatearPrecio(producto.precio)}</p>
          {!agotado && (
            <button
              type="button"
              onClick={manejarAgregar}
              aria-label={`Agregar ${producto.nombre} al carrito`}
              className="mt-1 w-full rounded bg-[#c45c2a] py-1.5 text-xs font-semibold text-white hover:bg-[#a64a20]"
            >
              + Carrito
            </button>
          )}
        </div>
      </article>
    </Link>
  )
}

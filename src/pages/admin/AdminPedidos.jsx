import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listarTodosPedidos } from '../../services/pedidoService.js'
import { formatearPrecio } from '../../lib/formato.js'

const COLOR_ESTADO = {
  pagada: 'bg-green-100 text-green-800',
  pendiente: 'bg-yellow-100 text-yellow-800',
  rechazada: 'bg-red-100 text-red-800',
}

function formatearFecha(iso) {
  if (!iso) return ''
  try {
    return new Intl.DateTimeFormat('es-MX', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

export default function AdminPedidos() {
  const [pedidos, setPedidos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let activo = true
    listarTodosPedidos().then((resultado) => {
      if (!activo) return
      if (resultado.error) setError(resultado.error.mensaje)
      else setPedidos(resultado.pedidos)
      setCargando(false)
    })
    return () => {
      activo = false
    }
  }, [])

  return (
    <section className="px-4 pt-6">
      <Link to="/admin" className="text-sm text-[#c45c2a] underline">
        ← Volver
      </Link>
      <h1 className="mt-2 text-xl font-semibold">Órdenes</h1>

      {cargando ? (
        <p className="mt-6 text-neutral-600" role="status">
          Cargando…
        </p>
      ) : error ? (
        <p role="alert" className="mt-6 text-red-600">
          {error}
        </p>
      ) : pedidos.length === 0 ? (
        <p className="mt-6 text-neutral-600">No hay pedidos registrados.</p>
      ) : (
        <ul className="mt-4 divide-y divide-neutral-200">
          {pedidos.map((p) => (
            <li key={p.id} className="py-3 text-sm">
              <div className="flex items-center justify-between">
                <p className="font-mono text-xs text-neutral-500">
                  {p.numero_confirmacion ?? p.id.slice(0, 8)}
                </p>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    COLOR_ESTADO[p.estado] ?? 'bg-neutral-100 text-neutral-700'
                  }`}
                >
                  {p.estado}
                </span>
              </div>
              <p className="mt-1">
                {p.perfiles?.nombre || 'Usuario'} ·{' '}
                <span className="font-semibold">{formatearPrecio(p.total)}</span>
              </p>
              <p className="text-xs text-neutral-500">{formatearFecha(p.creado_en)}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

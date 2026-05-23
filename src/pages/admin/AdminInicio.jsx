import { Link } from 'react-router-dom'

const secciones = [
  {
    to: '/admin/productos',
    titulo: 'Productos',
    descripcion: 'Crear, editar y activar productos del catálogo (RU-05).',
  },
  {
    to: '/admin/pedidos',
    titulo: 'Órdenes',
    descripcion: 'Visualizar los pedidos registrados (RU-06).',
  },
]

export default function AdminInicio() {
  return (
    <section className="px-4 pt-6">
      <h1 className="text-2xl font-semibold">Panel de administración</h1>
      <p className="mt-1 text-sm text-neutral-600">
        Acceso restringido por RLS al rol <span className="font-mono">admin</span>.
      </p>

      <ul className="mt-6 space-y-3">
        {secciones.map((s) => (
          <li key={s.to}>
            <Link
              to={s.to}
              className="block rounded-lg border border-neutral-200 p-4"
            >
              <h2 className="text-base font-semibold">{s.titulo}</h2>
              <p className="mt-1 text-sm text-neutral-600">{s.descripcion}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

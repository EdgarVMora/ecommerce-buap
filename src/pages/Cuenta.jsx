import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Cuenta() {
  const { usuario, perfil, cerrarSesion } = useAuth()
  const navigate = useNavigate()
  const esAdmin = perfil?.rol === 'admin'

  async function manejarCerrarSesion() {
    await cerrarSesion()
    navigate('/login', { replace: true })
  }

  return (
    <section className="px-4 pt-6">
      <h1 className="text-2xl font-semibold">Mi cuenta</h1>
      <dl className="mt-4 space-y-2 text-sm">
        <div>
          <dt className="text-neutral-500">Nombre</dt>
          <dd className="font-medium">{perfil?.nombre || '—'}</dd>
        </div>
        <div>
          <dt className="text-neutral-500">Correo</dt>
          <dd className="font-medium">{usuario?.email}</dd>
        </div>
        <div>
          <dt className="text-neutral-500">Rol</dt>
          <dd className="font-medium">{perfil?.rol ?? 'cliente'}</dd>
        </div>
      </dl>

      {esAdmin && (
        <Link
          to="/admin"
          className="mt-6 block w-full rounded bg-[#c45c2a] py-3 text-center font-semibold text-white"
        >
          Ir al panel de administración
        </Link>
      )}

      <button
        type="button"
        onClick={manejarCerrarSesion}
        className="mt-4 w-full rounded border border-[#c45c2a] py-3 font-semibold text-[#c45c2a]"
      >
        Cerrar sesión
      </button>
    </section>
  )
}

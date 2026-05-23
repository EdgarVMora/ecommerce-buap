import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function AdminRoute({ children }) {
  const { usuario, perfil, cargando } = useAuth()
  const location = useLocation()

  if (cargando) {
    return (
      <div className="px-4 pt-6 text-neutral-600" role="status">
        Cargando…
      </div>
    )
  }

  if (!usuario) {
    return <Navigate to="/login" state={{ desde: location.pathname }} replace />
  }

  if (perfil?.rol !== 'admin') {
    return <Navigate to="/" replace />
  }

  return children
}

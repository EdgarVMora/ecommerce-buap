// Controlador · Característica 1 (Autenticación) · CU-1
// Orquesta la sesión entre Vista y Modelo. Las pantallas consumen useAuth();
// no conocen Supabase.

import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import {
  cerrarSesion as svcCerrarSesion,
  iniciarSesion as svcIniciarSesion,
  obtenerPerfil,
  obtenerSesionActual,
  registrarUsuario,
  suscribirCambiosAuth,
} from '../services/perfilService.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [perfil, setPerfil] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let activo = true

    async function sincronizar(sesion) {
      if (!sesion?.user) {
        if (activo) {
          setUsuario(null)
          setPerfil(null)
        }
        return
      }
      const perfilUsuario = await obtenerPerfil(sesion.user.id)
      if (activo) {
        setUsuario(sesion.user)
        setPerfil(perfilUsuario)
      }
    }

    obtenerSesionActual().then(async (sesion) => {
      await sincronizar(sesion)
      if (activo) setCargando(false)
    })

    const desuscribir = suscribirCambiosAuth((sesion) => {
      sincronizar(sesion)
    })

    return () => {
      activo = false
      desuscribir()
    }
  }, [])

  const registrar = useCallback((datos) => registrarUsuario(datos), [])
  const iniciarSesion = useCallback((datos) => svcIniciarSesion(datos), [])
  const cerrarSesion = useCallback(() => svcCerrarSesion(), [])

  return (
    <AuthContext.Provider
      value={{ usuario, perfil, cargando, registrar, iniciarSesion, cerrarSesion }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}

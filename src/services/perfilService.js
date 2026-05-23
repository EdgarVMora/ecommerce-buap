// Modelo · Característica 1 (Autenticación) · RU-01 · CU-1
// Envuelve supabase.auth y la tabla `perfiles`. Único punto que toca Supabase
// para temas de sesión y perfil. La Vista nunca importa supabase directamente.

import { supabase } from '../lib/supabaseClient.js'

function clasificarError(error) {
  const mensaje = error?.message ?? ''
  const code = error?.code ?? ''

  if (code === 'user_already_exists' || /already (registered|exists)/i.test(mensaje)) {
    return { tipo: 'correo_duplicado', mensaje: 'Ese correo ya está registrado.' }
  }
  if (code === 'invalid_credentials' || /invalid login credentials/i.test(mensaje)) {
    return { tipo: 'credenciales_invalidas', mensaje: 'Correo o contraseña incorrectos.' }
  }
  if (code === 'weak_password') {
    return { tipo: 'contrasena_debil', mensaje: 'La contraseña es demasiado débil.' }
  }
  return { tipo: 'desconocido', mensaje: mensaje || 'Ocurrió un error inesperado.' }
}

export async function registrarUsuario({ nombre, correo, contrasena }) {
  const { data, error } = await supabase.auth.signUp({
    email: correo,
    password: contrasena,
    options: { data: { nombre } },
  })
  if (error) return { error: clasificarError(error) }
  return { usuario: data.user, sesion: data.session }
}

export async function iniciarSesion({ correo, contrasena }) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: correo,
    password: contrasena,
  })
  if (error) return { error: clasificarError(error) }
  return { usuario: data.user, sesion: data.session }
}

export async function cerrarSesion() {
  const { error } = await supabase.auth.signOut()
  if (error) return { error: clasificarError(error) }
  return {}
}

export async function obtenerSesionActual() {
  const { data } = await supabase.auth.getSession()
  return data.session
}

export async function obtenerPerfil(idUsuario) {
  const { data, error } = await supabase
    .from('perfiles')
    .select('id, nombre, rol')
    .eq('id', idUsuario)
    .maybeSingle()
  if (error) return null
  return data
}

export function suscribirCambiosAuth(callback) {
  const { data } = supabase.auth.onAuthStateChange((_evento, sesion) => {
    callback(sesion)
  })
  return () => data.subscription.unsubscribe()
}

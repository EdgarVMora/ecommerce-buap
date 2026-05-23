// Pruebas CU-1 (Login) · trazadas a Característica 1 / RU-01.
// Cubre flujo básico y credenciales inválidas.

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../services/perfilService.js', () => ({
  registrarUsuario: vi.fn(),
  iniciarSesion: vi.fn(),
  cerrarSesion: vi.fn(),
  obtenerSesionActual: vi.fn(),
  obtenerPerfil: vi.fn(),
  suscribirCambiosAuth: vi.fn(() => () => {}),
}))

import {
  iniciarSesion,
  obtenerSesionActual,
} from '../services/perfilService.js'
import { AuthProvider } from '../context/AuthContext.jsx'
import Login from '../pages/Login.jsx'

function renderLogin() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <Login />
      </AuthProvider>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  obtenerSesionActual.mockResolvedValue(null)
})

describe('Login · CU-1', () => {
  it('flujo básico: llama al servicio con las credenciales', async () => {
    iniciarSesion.mockResolvedValue({ usuario: { id: 'u-1' } })
    const user = userEvent.setup()
    renderLogin()

    await user.type(screen.getByLabelText(/correo/i), 'edgar@example.com')
    await user.type(screen.getByLabelText(/contraseña/i), 'secreto123')
    await user.click(screen.getByRole('button', { name: /iniciar sesión/i }))

    expect(iniciarSesion).toHaveBeenCalledWith({
      correo: 'edgar@example.com',
      contrasena: 'secreto123',
    })
  })

  it('credenciales inválidas → muestra mensaje de error del servicio', async () => {
    iniciarSesion.mockResolvedValue({
      error: {
        tipo: 'credenciales_invalidas',
        mensaje: 'Correo o contraseña incorrectos.',
      },
    })
    const user = userEvent.setup()
    renderLogin()

    await user.type(screen.getByLabelText(/correo/i), 'edgar@example.com')
    await user.type(screen.getByLabelText(/contraseña/i), 'mala')
    await user.click(screen.getByRole('button', { name: /iniciar sesión/i }))

    expect(
      await screen.findByText(/correo o contraseña incorrectos/i),
    ).toBeInTheDocument()
  })
})

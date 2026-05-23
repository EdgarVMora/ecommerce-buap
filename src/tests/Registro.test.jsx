// Pruebas CU-1 (Registro) · trazadas a Característica 1 / RU-01.
// Cubre flujo básico, A1 (correo ya registrado) y E1 (datos inválidos).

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
  registrarUsuario,
  obtenerSesionActual,
} from '../services/perfilService.js'
import { AuthProvider } from '../context/AuthContext.jsx'
import Registro from '../pages/Registro.jsx'

function renderRegistro() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <Registro />
      </AuthProvider>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  obtenerSesionActual.mockResolvedValue(null)
})

describe('Registro · CU-1', () => {
  it('flujo básico: con datos válidos llama al servicio con los datos correctos', async () => {
    registrarUsuario.mockResolvedValue({ usuario: { id: 'u-1' } })
    const user = userEvent.setup()
    renderRegistro()

    await user.type(screen.getByLabelText(/nombre/i), 'Edgar')
    await user.type(screen.getByLabelText(/correo/i), 'edgar@example.com')
    await user.type(screen.getByLabelText(/contraseña/i), 'secreto123')
    await user.click(screen.getByRole('button', { name: /crear cuenta/i }))

    expect(registrarUsuario).toHaveBeenCalledWith({
      nombre: 'Edgar',
      correo: 'edgar@example.com',
      contrasena: 'secreto123',
    })
  })

  it('A1: correo ya registrado → muestra mensaje específico', async () => {
    registrarUsuario.mockResolvedValue({
      error: { tipo: 'correo_duplicado', mensaje: 'Ese correo ya está registrado.' },
    })
    const user = userEvent.setup()
    renderRegistro()

    await user.type(screen.getByLabelText(/nombre/i), 'Edgar')
    await user.type(screen.getByLabelText(/correo/i), 'existente@example.com')
    await user.type(screen.getByLabelText(/contraseña/i), 'secreto123')
    await user.click(screen.getByRole('button', { name: /crear cuenta/i }))

    expect(
      await screen.findByText(/ese correo ya está registrado/i),
    ).toBeInTheDocument()
  })

  it('E1: datos inválidos → validación inline, no llama al servicio', async () => {
    const user = userEvent.setup()
    renderRegistro()

    await user.type(screen.getByLabelText(/nombre/i), 'Edgar')
    await user.type(screen.getByLabelText(/correo/i), 'no-es-correo')
    await user.type(screen.getByLabelText(/contraseña/i), '123')
    await user.click(screen.getByRole('button', { name: /crear cuenta/i }))

    expect(registrarUsuario).not.toHaveBeenCalled()
    expect(screen.getByText(/correo válido/i)).toBeInTheDocument()
    expect(screen.getByText(/al menos 6 caracteres/i)).toBeInTheDocument()
  })
})

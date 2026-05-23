// Implementa: CP-01, CP-02, CP-03 (plan_de_pruebas.md §7.1)
// Característica 1 · CU-1 Registrarse · RU-01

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
  it('CP-01 · CU-1 flujo básico — datos válidos invocan el servicio con la carga correcta', async () => {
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

  it('CP-02 · CU-1 A1 — correo ya registrado muestra mensaje específico', async () => {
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

  it('CP-03 · CU-1 E1 — datos inválidos disparan validación inline y no invocan el servicio', async () => {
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

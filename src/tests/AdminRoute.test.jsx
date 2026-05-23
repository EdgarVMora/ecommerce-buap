// Implementa: CP-34, CP-35, CP-36 (plan_de_pruebas.md §7.5)
// Característica 5 · guardia de rol del panel admin · RU-05.

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'

vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: vi.fn(),
}))

import { useAuth } from '../context/AuthContext.jsx'
import AdminRoute from '../components/AdminRoute.jsx'

function renderRuta() {
  return render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <p>contenido admin</p>
            </AdminRoute>
          }
        />
        <Route path="/login" element={<p>pantalla login</p>} />
        <Route path="/" element={<p>inicio público</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('AdminRoute', () => {
  it('CP-34 · Redirige a /login cuando no hay usuario autenticado', () => {
    useAuth.mockReturnValue({ usuario: null, perfil: null, cargando: false })
    renderRuta()
    expect(screen.getByText('pantalla login')).toBeInTheDocument()
  })

  it('CP-35 · Redirige a / cuando el usuario tiene rol distinto de admin', () => {
    useAuth.mockReturnValue({
      usuario: { id: 'u1' },
      perfil: { rol: 'cliente' },
      cargando: false,
    })
    renderRuta()
    expect(screen.getByText('inicio público')).toBeInTheDocument()
  })

  it('CP-36 · Renderiza los children cuando el rol es admin', () => {
    useAuth.mockReturnValue({
      usuario: { id: 'u1' },
      perfil: { rol: 'admin' },
      cargando: false,
    })
    renderRuta()
    expect(screen.getByText('contenido admin')).toBeInTheDocument()
  })
})

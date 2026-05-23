// Implementa: CP-41, CP-42 (plan_de_pruebas.md §7.6)
// Característica 6 · RU-06 · visualización admin de pedidos.

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../services/pedidoService.js', () => ({
  listarTodosPedidos: vi.fn(),
  crearPedido: vi.fn(),
  listarPedidosUsuario: vi.fn(),
}))

import { listarTodosPedidos } from '../services/pedidoService.js'
import AdminPedidos from '../pages/admin/AdminPedidos.jsx'

function renderAdminPedidos() {
  return render(
    <MemoryRouter>
      <AdminPedidos />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('AdminPedidos', () => {
  it('CP-41 · Estado vacío — muestra mensaje cuando no hay pedidos', async () => {
    listarTodosPedidos.mockResolvedValue({ pedidos: [] })
    renderAdminPedidos()
    expect(
      await screen.findByText(/no hay pedidos registrados/i),
    ).toBeInTheDocument()
  })

  it('CP-42 · Renderiza pedidos con número, usuario, total y estado (badge)', async () => {
    listarTodosPedidos.mockResolvedValue({
      pedidos: [
        {
          id: 'pe-1',
          estado: 'pagada',
          total: 250,
          numero_confirmacion: 'MOCK-AAA',
          creado_en: '2026-05-22T10:00:00Z',
          id_usuario: 'u1',
          perfiles: { nombre: 'Edgar' },
        },
        {
          id: 'pe-2',
          estado: 'pendiente',
          total: 80,
          numero_confirmacion: null,
          creado_en: '2026-05-22T11:00:00Z',
          id_usuario: 'u2',
          perfiles: { nombre: 'Emiliano' },
        },
      ],
    })

    renderAdminPedidos()

    expect(await screen.findByText('MOCK-AAA')).toBeInTheDocument()
    expect(screen.getByText('pagada')).toBeInTheDocument()
    expect(screen.getByText('pendiente')).toBeInTheDocument()
    expect(screen.getByText(/Edgar/)).toBeInTheDocument()
    expect(screen.getByText(/Emiliano/)).toBeInTheDocument()
  })
})

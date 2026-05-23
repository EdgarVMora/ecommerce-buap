// Implementa: CP-37, CP-38 (plan_de_pruebas.md §7.5)
// Característica 5 · RU-05 · lista admin + alternar activo.

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../services/productoService.js', () => ({
  listarTodosProductos: vi.fn(),
  cambiarEstadoProducto: vi.fn(),
  obtenerProductoAdmin: vi.fn(),
  crearProducto: vi.fn(),
  actualizarProducto: vi.fn(),
}))

import {
  cambiarEstadoProducto,
  listarTodosProductos,
} from '../services/productoService.js'
import AdminProductos from '../pages/admin/AdminProductos.jsx'

const PRODUCTOS = [
  { id: 'p1', nombre: 'Blazer', descripcion: 'd', precio: 100, stock: 5, imagen_url: null, activo: true },
  { id: 'p2', nombre: 'Tenis', descripcion: 'd', precio: 50, stock: 10, imagen_url: null, activo: false },
]

function renderAdminProductos() {
  return render(
    <MemoryRouter>
      <AdminProductos />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('AdminProductos', () => {
  it('CP-37 · Lista productos activos e inactivos con su etiqueta de estado', async () => {
    listarTodosProductos.mockResolvedValue({ productos: PRODUCTOS })
    renderAdminProductos()

    expect(await screen.findByText('Blazer')).toBeInTheDocument()
    expect(screen.getByText('Tenis')).toBeInTheDocument()
    expect(screen.getByText('activo')).toBeInTheDocument()
    expect(screen.getByText('inactivo')).toBeInTheDocument()
  })

  it('CP-38 · Botón "Desactivar" invoca cambiarEstadoProducto con activo=false', async () => {
    listarTodosProductos.mockResolvedValue({ productos: PRODUCTOS })
    cambiarEstadoProducto.mockResolvedValue({
      producto: { ...PRODUCTOS[0], activo: false },
    })
    const user = userEvent.setup()
    renderAdminProductos()

    await screen.findByText('Blazer')
    const botones = screen.getAllByRole('button', { name: /desactivar/i })
    await user.click(botones[0])

    expect(cambiarEstadoProducto).toHaveBeenCalledWith('p1', false)
  })
})

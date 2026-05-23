// Característica 5 (RU-05) · lista admin + alternar activo.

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
  it('lista productos activos e inactivos con su estado', async () => {
    listarTodosProductos.mockResolvedValue({ productos: PRODUCTOS })
    renderAdminProductos()

    expect(await screen.findByText('Blazer')).toBeInTheDocument()
    expect(screen.getByText('Tenis')).toBeInTheDocument()
    expect(screen.getByText('activo')).toBeInTheDocument()
    expect(screen.getByText('inactivo')).toBeInTheDocument()
  })

  it('alterna el estado activo de un producto', async () => {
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

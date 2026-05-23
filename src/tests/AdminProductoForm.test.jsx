// Implementa: CP-39, CP-40 (plan_de_pruebas.md §7.5)
// Característica 5 · RU-05 · creación de producto desde el admin.

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'

vi.mock('../services/productoService.js', () => ({
  listarTodosProductos: vi.fn(),
  cambiarEstadoProducto: vi.fn(),
  obtenerProductoAdmin: vi.fn(),
  crearProducto: vi.fn(),
  actualizarProducto: vi.fn(),
}))

import { crearProducto } from '../services/productoService.js'
import AdminProductoForm from '../pages/admin/AdminProductoForm.jsx'

function renderNuevo() {
  return render(
    <MemoryRouter initialEntries={['/admin/productos/nuevo']}>
      <Routes>
        <Route path="/admin/productos/nuevo" element={<AdminProductoForm />} />
        <Route path="/admin/productos" element={<p>lista admin</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('AdminProductoForm · nuevo', () => {
  it('CP-39 · Crea un producto con los datos del formulario y navega a la lista', async () => {
    crearProducto.mockResolvedValue({ producto: { id: 'p-nuevo' } })
    const user = userEvent.setup()
    renderNuevo()

    await user.type(screen.getByLabelText(/nombre/i), 'Sombrero')
    await user.type(screen.getByLabelText(/precio/i), '120')
    await user.type(screen.getByLabelText(/stock/i), '15')
    await user.click(screen.getByRole('button', { name: /crear producto/i }))

    expect(crearProducto).toHaveBeenCalledWith(
      expect.objectContaining({
        nombre: 'Sombrero',
        precio: '120',
        stock: '15',
        activo: true,
      }),
    )
    expect(await screen.findByText('lista admin')).toBeInTheDocument()
  })

  it('CP-40 · Validación: precio negativo no envía y muestra error inline', async () => {
    const user = userEvent.setup()
    renderNuevo()

    await user.type(screen.getByLabelText(/nombre/i), 'X')
    await user.type(screen.getByLabelText(/precio/i), '-5')
    await user.type(screen.getByLabelText(/stock/i), '0')
    await user.click(screen.getByRole('button', { name: /crear producto/i }))

    expect(crearProducto).not.toHaveBeenCalled()
    expect(
      screen.getByText(/precio debe ser un número mayor o igual a 0/i),
    ).toBeInTheDocument()
  })
})

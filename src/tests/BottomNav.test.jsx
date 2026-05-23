import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect } from 'vitest'
import BottomNav from '../components/BottomNav.jsx'

describe('BottomNav', () => {
  it('renderiza los 4 destinos del wireframe', () => {
    render(
      <MemoryRouter>
        <BottomNav />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: 'Inicio' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Explorar' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Carrito' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Cuenta' })).toBeInTheDocument()
  })
})

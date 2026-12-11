import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import { useAuth } from '../context/AuthContext'
import Navegacion from './Navegacion'

vi.mock('../context/AuthContext', () => ({ useAuth: vi.fn() }))

function mostrarMenu(sesion) {
  useAuth.mockReturnValue({ sesion, cerrarSesion: vi.fn() })
  render(<MemoryRouter><Navegacion /></MemoryRouter>)
}

describe('Navegacion', () => {
  it('sin sesión ofrece ingresar y registrarse', () => {
    mostrarMenu(null)

    expect(screen.getByRole('link', { name: 'Ingresar' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Registrarse' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Salir' })).not.toBeInTheDocument()
  })

  it('la recepcionista no ve las opciones exclusivas del administrador', () => {
    mostrarMenu({ nombre: 'Rosa', rol: 'RECEPCIONISTA' })

    expect(screen.getByRole('link', { name: 'Fichas' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Usuarios' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Reportes' })).not.toBeInTheDocument()
    expect(screen.getByText('Rosa · Recepcionista')).toBeInTheDocument()
  })
})

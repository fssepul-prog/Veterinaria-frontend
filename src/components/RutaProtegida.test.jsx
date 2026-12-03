import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { vi } from 'vitest'
import { useAuth } from '../context/AuthContext'
import RutaProtegida from './RutaProtegida'

vi.mock('../context/AuthContext', () => ({ useAuth: vi.fn() }))

function visitarReportes(sesion) {
  useAuth.mockReturnValue({ sesion })
  render(
    <MemoryRouter initialEntries={['/admin/reportes']}>
      <Routes>
        <Route element={<RutaProtegida roles={['ADMIN']} />}>
          <Route path="/admin/reportes" element={<p>Reportes</p>} />
        </Route>
        <Route path="/ingreso" element={<p>Pantalla de ingreso</p>} />
        <Route path="/recepcion/citas" element={<p>Citas de recepción</p>} />
      </Routes>
    </MemoryRouter>
  )
}

describe('RutaProtegida', () => {
  it('envía al ingreso a quien no ha iniciado sesión', () => {
    visitarReportes(null)

    expect(screen.getByText('Pantalla de ingreso')).toBeInTheDocument()
    expect(screen.queryByText('Reportes')).not.toBeInTheDocument()
  })

  it('devuelve a su inicio a un rol sin permiso para la vista', () => {
    visitarReportes({ rol: 'RECEPCIONISTA' })

    expect(screen.getByText('Citas de recepción')).toBeInTheDocument()
    expect(screen.queryByText('Reportes')).not.toBeInTheDocument()
  })
})

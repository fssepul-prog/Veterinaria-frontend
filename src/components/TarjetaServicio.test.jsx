import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import TarjetaServicio from './TarjetaServicio'

const servicio = {
  id: 3,
  nombre: 'Vacunación',
  categoria: 'Prevención',
  descripcion: 'Vacuna anual',
  especie: 'Perro',
  duracion: '30 min',
  precio: 15000,
}

describe('TarjetaServicio', () => {
  it('muestra los datos del servicio que recibe y enlaza a su solicitud de hora', () => {
    render(<MemoryRouter><TarjetaServicio servicio={servicio} /></MemoryRouter>)

    expect(screen.getByRole('heading', { name: 'Vacunación' })).toBeInTheDocument()
    expect(screen.getByText('$15.000')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Solicitar hora' })).toHaveAttribute('href', '/citas?servicio=3')
  })
})

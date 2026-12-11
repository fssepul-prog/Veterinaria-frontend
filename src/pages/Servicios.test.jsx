import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import { listarServicios } from '../services/servicioService'
import Servicios from './Servicios'

vi.mock('../services/servicioService', () => ({ listarServicios: vi.fn() }))

const servicios = [
  { id: 1, codigo: 'SV001', nombre: 'Consulta general', categoria: 'Consultas', especie: 'Perro / Gato', duracion: '30 min', precio: 20000 },
  { id: 2, codigo: 'SV002', nombre: 'Esterilización', categoria: 'Cirugía', especie: 'Gato', duracion: '2 h', precio: 90000 },
]

const mostrar = () => render(<MemoryRouter><Servicios /></MemoryRouter>)

describe('Servicios', () => {
  it('muestra el catálogo y avisa cuando una categoría no tiene servicios', async () => {
    listarServicios.mockResolvedValue(servicios)
    mostrar()

    expect(await screen.findByRole('heading', { name: 'Consulta general' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Esterilización' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Exámenes' }))

    expect(screen.getByText('No hay servicios disponibles en esta categoría.')).toBeInTheDocument()
  })

  it('muestra el error cuando no se puede cargar el catálogo', async () => {
    listarServicios.mockRejectedValue(new Error('No fue posible conectar con el servidor.'))
    mostrar()

    expect(await screen.findByRole('alert')).toHaveTextContent('No fue posible conectar con el servidor.')
  })
})

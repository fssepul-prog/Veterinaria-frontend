import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { eliminarServicio, listarServicios } from '../../services/servicioService'
import AdminServicios from './AdminServicios'

vi.mock('../../services/servicioService', () => ({
  listarServicios: vi.fn(),
  crearServicio: vi.fn(),
  actualizarServicio: vi.fn(),
  eliminarServicio: vi.fn(),
}))

const servicios = [
  { id: 1, codigo: 'SV001', nombre: 'Consulta general', categoria: 'Consultas', duracion: '30 min', precio: 20000 },
  { id: 2, codigo: 'SV002', nombre: 'Esterilización', categoria: 'Cirugía', duracion: '2 h', precio: 90000 },
]

describe('AdminServicios', () => {
  beforeEach(() => {
    listarServicios.mockResolvedValue(servicios)
  })

  it('lista los servicios del backend y los filtra por categoría', async () => {
    render(<AdminServicios />)

    expect(await screen.findByText('Consulta general')).toBeInTheDocument()
    expect(screen.getByText('Esterilización')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Cirugía' }))

    expect(screen.queryByText('Consulta general')).not.toBeInTheDocument()
    expect(screen.getByText('Esterilización')).toBeInTheDocument()
  })

  it('elimina un servicio después de confirmar', async () => {
    eliminarServicio.mockResolvedValue(null)
    render(<AdminServicios />)

    const fila = (await screen.findByText('Consulta general')).closest('tr')
    await userEvent.click(within(fila).getByRole('button', { name: 'Eliminar' }))
    await userEvent.click(within(fila).getByRole('button', { name: 'Sí' }))

    expect(eliminarServicio).toHaveBeenCalledWith(1)
    expect(screen.queryByText('Consulta general')).not.toBeInTheDocument()
  })
})

import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import { useAuth } from '../../context/AuthContext'
import { crearCita } from '../../services/citaService'
import { listarServicios } from '../../services/servicioService'
import Citas from './Citas'

vi.mock('../../context/AuthContext', () => ({ useAuth: vi.fn() }))
vi.mock('../../services/servicioService', () => ({ listarServicios: vi.fn() }))
vi.mock('../../services/citaService', () => ({ crearCita: vi.fn() }))

async function mostrarYCompletar() {
  render(<MemoryRouter><Citas /></MemoryRouter>)
  await screen.findByRole('option', { name: /Consulta general/ })

  await userEvent.type(screen.getByLabelText('Nombre de la mascota'), 'Firulais')
  await userEvent.selectOptions(screen.getByLabelText('Especie'), 'Perro')
  await userEvent.selectOptions(screen.getByLabelText('Servicio solicitado'), '1')
  // El input de fecha se cambia con fireEvent porque jsdom no simula el selector de calendario
  fireEvent.change(screen.getByLabelText('Fecha preferida'), { target: { value: '2027-01-15' } })
  await userEvent.selectOptions(screen.getByLabelText('Hora preferida'), '10:00')
  await userEvent.click(screen.getByRole('button', { name: 'Enviar solicitud' }))
}

describe('Citas', () => {
  beforeEach(() => {
    crearCita.mockReset()
    useAuth.mockReturnValue({ sesion: { nombre: 'Ana', correo: 'ana@correo.cl' } })
    listarServicios.mockResolvedValue([{ id: 1, nombre: 'Consulta general', precio: 20000 }])
  })

  it('exige mascota, especie, servicio, fecha y hora antes de enviar', async () => {
    render(<MemoryRouter><Citas /></MemoryRouter>)
    await userEvent.click(screen.getByRole('button', { name: 'Enviar solicitud' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Completa la mascota, la especie, el servicio, la fecha y la hora.')
    expect(crearCita).not.toHaveBeenCalled()
  })

  it('envía la solicitud y muestra la confirmación con su estado', async () => {
    crearCita.mockResolvedValue({ id: 9, mascota: 'Firulais', fecha: '2027-01-15', hora: '10:00', estado: 'PENDIENTE' })
    await mostrarYCompletar()

    expect(crearCita).toHaveBeenCalledWith(expect.objectContaining({
      dueno: 'Ana', mascota: 'Firulais', especie: 'Perro', servicio: { id: 1 }, fecha: '2027-01-15', hora: '10:00',
    }))
    expect(await screen.findByRole('heading', { name: '¡Solicitud enviada!' })).toBeInTheDocument()
  })

  it('muestra el mensaje del backend si la hora no está disponible', async () => {
    crearCita.mockRejectedValue(new Error('La hora seleccionada ya está tomada'))
    await mostrarYCompletar()

    expect(await screen.findByRole('alert')).toHaveTextContent('La hora seleccionada ya está tomada')
  })
})

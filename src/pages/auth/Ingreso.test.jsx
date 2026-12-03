import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import { useAuth } from '../../context/AuthContext'
import Ingreso from './Ingreso'

// Mock de useAuth para no depender del backend
vi.mock('../../context/AuthContext', () => ({ useAuth: vi.fn() }))

const iniciarSesion = vi.fn()

function mostrarIngreso() {
  useAuth.mockReturnValue({ sesion: null, iniciarSesion })
  render(<MemoryRouter><Ingreso /></MemoryRouter>)
}

describe('Ingreso', () => {
  beforeEach(() => {
    iniciarSesion.mockReset()
  })

  it('no envía el formulario si el correo y la contraseña están vacíos', async () => {
    mostrarIngreso()
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Ingresa tu correo y tu contraseña.')
    expect(iniciarSesion).not.toHaveBeenCalled()
  })

  it('muestra el mensaje del backend cuando las credenciales son incorrectas', async () => {
    iniciarSesion.mockRejectedValue(new Error('Correo o contraseña incorrectos'))
    mostrarIngreso()

    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'ana@correo.cl')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'clave-mala')
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))

    expect(iniciarSesion).toHaveBeenCalledWith({ correo: 'ana@correo.cl', password: 'clave-mala' })
    expect(await screen.findByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos')
  })
})

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { vi } from 'vitest'
import { useAuth } from '../../context/AuthContext'
import Registro from './Registro'

vi.mock('../../context/AuthContext', () => ({ useAuth: vi.fn() }))

const registrarse = vi.fn()

function mostrarRegistro() {
  useAuth.mockReturnValue({ sesion: null, registrarse })
  render(
    <MemoryRouter initialEntries={['/registro']}>
      <Routes>
        <Route path="/registro" element={<Registro />} />
        <Route path="/mi-cuenta" element={<p>Mi cuenta</p>} />
      </Routes>
    </MemoryRouter>
  )
}

async function completar({ nombre, correo, contrasena }) {
  await userEvent.type(screen.getByLabelText('Nombre completo'), nombre)
  await userEvent.type(screen.getByLabelText('Correo electrónico'), correo)
  await userEvent.type(screen.getByLabelText('Contraseña'), contrasena)
  await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }))
}

describe('Registro', () => {
  beforeEach(() => {
    registrarse.mockReset()
  })

  it('rechaza un correo sin formato válido', async () => {
    mostrarRegistro()
    await completar({ nombre: 'Ana Pérez', correo: 'ana@correo', contrasena: 'clave-segura' })

    expect(screen.getByRole('alert')).toHaveTextContent('Ingresa un correo válido')
    expect(registrarse).not.toHaveBeenCalled()
  })

  it('exige una contraseña de al menos 8 caracteres', async () => {
    mostrarRegistro()
    await completar({ nombre: 'Ana Pérez', correo: 'ana@correo.cl', contrasena: 'corta' })

    expect(screen.getByRole('alert')).toHaveTextContent('al menos 8 caracteres')
    expect(registrarse).not.toHaveBeenCalled()
  })

  it('crea la cuenta y lleva al dueño a Mi cuenta', async () => {
    registrarse.mockResolvedValue()
    mostrarRegistro()
    await completar({ nombre: '  Ana Pérez ', correo: 'ana@correo.cl', contrasena: 'clave-segura' })

    expect(registrarse).toHaveBeenCalledWith({
      nombre: 'Ana Pérez', correo: 'ana@correo.cl', telefono: '', password: 'clave-segura',
    })
    expect(await screen.findByText('Mi cuenta')).toBeInTheDocument()
  })
})

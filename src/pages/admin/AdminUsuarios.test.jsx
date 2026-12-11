import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { useAuth } from '../../context/AuthContext'
import { actualizarUsuario, crearUsuario, listarUsuarios } from '../../services/usuarioService'
import AdminUsuarios from './AdminUsuarios'

vi.mock('../../context/AuthContext', () => ({ useAuth: vi.fn() }))
vi.mock('../../services/usuarioService', () => ({
  listarUsuarios: vi.fn(),
  crearUsuario: vi.fn(),
  actualizarUsuario: vi.fn(),
}))

const admin = { id: 1, nombre: 'Admin', correo: 'admin@vet.cl', rol: 'ADMIN', activo: true }
const ana = { id: 2, nombre: 'Ana', correo: 'ana@correo.cl', rol: 'CLIENTE', activo: true }

describe('AdminUsuarios', () => {
  beforeEach(() => {
    useAuth.mockReturnValue({ sesion: { correo: 'admin@vet.cl', rol: 'ADMIN' } })
    listarUsuarios.mockResolvedValue([admin, ana])
  })

  it('el administrador no puede quitarse acceso, pero sí desactivar a otro usuario', async () => {
    actualizarUsuario.mockResolvedValue({ ...ana, activo: false })
    render(<AdminUsuarios />)

    const filaAdmin = (await screen.findByText('admin@vet.cl')).closest('tr')
    expect(within(filaAdmin).getByLabelText('Rol de Admin')).toBeDisabled()
    expect(within(filaAdmin).getByRole('button', { name: 'Desactivar' })).toBeDisabled()

    const filaAna = screen.getByText('ana@correo.cl').closest('tr')
    await userEvent.click(within(filaAna).getByRole('button', { name: 'Desactivar' }))

    expect(actualizarUsuario).toHaveBeenCalledWith(2, { activo: false })
    expect(await within(filaAna).findByText('Inactivo')).toBeInTheDocument()
  })

  it('agrega a la tabla el usuario creado desde el formulario', async () => {
    crearUsuario.mockResolvedValue({ id: 3, nombre: 'Pedro Soto', correo: 'pedro@vet.cl', rol: 'RECEPCIONISTA', activo: true })
    render(<AdminUsuarios />)
    await screen.findByText('ana@correo.cl')

    await userEvent.type(screen.getByLabelText('Nombre'), 'Pedro Soto')
    await userEvent.type(screen.getByLabelText('Correo'), 'pedro@vet.cl')
    await userEvent.selectOptions(screen.getByLabelText('Rol'), 'RECEPCIONISTA')
    await userEvent.type(screen.getByLabelText('Contraseña inicial'), 'clave-segura')
    await userEvent.click(screen.getByRole('button', { name: 'Crear usuario' }))

    expect(crearUsuario).toHaveBeenCalledWith(expect.objectContaining({ correo: 'pedro@vet.cl', rol: 'RECEPCIONISTA' }))
    expect(await screen.findByText('pedro@vet.cl')).toBeInTheDocument()
  })
})

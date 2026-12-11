import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import FormularioUsuario from './FormularioUsuario'

describe('FormularioUsuario', () => {
  it('no crea el usuario si el correo no tiene formato válido', async () => {
    const onGuardar = vi.fn()
    render(<FormularioUsuario onGuardar={onGuardar} />)

    await userEvent.type(screen.getByLabelText('Nombre'), 'Pedro Soto')
    await userEvent.type(screen.getByLabelText('Correo'), 'pedro.correo.cl')
    await userEvent.selectOptions(screen.getByLabelText('Rol'), 'RECEPCIONISTA')
    await userEvent.type(screen.getByLabelText('Contraseña inicial'), 'clave-segura')
    await userEvent.click(screen.getByRole('button', { name: 'Crear usuario' }))

    expect(screen.getByRole('alert')).toHaveTextContent('El correo no tiene un formato válido.')
    expect(onGuardar).not.toHaveBeenCalled()
  })

  it('al editar no pide contraseña ni envía el correo', async () => {
    const onGuardar = vi.fn().mockResolvedValue(true)
    const usuario = { id: 4, nombre: 'Ana', correo: 'ana@correo.cl', telefono: '', rol: 'CLIENTE' }
    render(<FormularioUsuario usuarioEditando={usuario} onGuardar={onGuardar} />)

    expect(screen.queryByLabelText('Contraseña inicial')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Correo')).toBeDisabled()

    await userEvent.type(screen.getByLabelText('Nombre'), ' María')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(onGuardar).toHaveBeenCalledWith({ nombre: 'Ana María', telefono: '', rol: 'CLIENTE' })
  })
})

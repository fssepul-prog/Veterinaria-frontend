import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import FormularioServicio from './FormularioServicio'

describe('FormularioServicio', () => {
  it('no guarda si faltan los campos obligatorios', async () => {
    const onGuardar = vi.fn()
    render(<FormularioServicio onGuardar={onGuardar} />)

    await userEvent.click(screen.getByRole('button', { name: 'Crear servicio' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Código, nombre, categoría y precio son obligatorios.')
    expect(onGuardar).not.toHaveBeenCalled()
  })

  it('envía el precio como número y limpia el formulario al crear', async () => {
    const onGuardar = vi.fn().mockResolvedValue(true)
    render(<FormularioServicio onGuardar={onGuardar} />)

    await userEvent.type(screen.getByLabelText('Código'), 'SV013')
    await userEvent.type(screen.getByLabelText('Nombre'), 'Limpieza dental')
    await userEvent.selectOptions(screen.getByLabelText('Categoría'), 'Otros')
    await userEvent.type(screen.getByLabelText('Precio (CLP)'), '25000')
    await userEvent.click(screen.getByRole('button', { name: 'Crear servicio' }))

    expect(onGuardar).toHaveBeenCalledWith(expect.objectContaining({
      codigo: 'SV013', nombre: 'Limpieza dental', categoria: 'Otros', precio: 25000,
    }))
    expect(screen.getByLabelText('Código')).toHaveValue('')
  })
})

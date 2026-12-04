import { esCorreo } from './validaciones'

describe('validaciones', () => {
  it('acepta un correo con formato válido y rechaza los incompletos', () => {
    expect(esCorreo('ana@correo.cl')).toBe(true)
    expect(esCorreo('ana@correo')).toBe(false)
    expect(esCorreo('ana correo.cl')).toBe(false)
  })
})

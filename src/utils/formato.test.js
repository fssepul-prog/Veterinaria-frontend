import { formatearFecha, pesos } from './formato'

describe('formato', () => {
  it('muestra los precios en pesos chilenos con separador de miles', () => {
    expect(pesos(15000)).toBe('$15.000')
    expect(pesos(null)).toBe('$0')
  })

  it('convierte la fecha del backend al formato día-mes-año', () => {
    expect(formatearFecha('2026-12-01')).toBe('01-12-2026')
    expect(formatearFecha(null)).toBe('—')
  })
})

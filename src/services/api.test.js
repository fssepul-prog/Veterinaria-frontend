import { vi } from 'vitest'
import { eliminarServicio, listarServicios } from './servicioService'

const respuesta = (status, cuerpo) => ({ ok: status < 400, status, json: async () => cuerpo })

describe('api', () => {
  let espiaFetch

  beforeEach(() => {
    sessionStorage.clear()
    // Espía sobre fetch: registra cada llamada y evita salir a la red
    espiaFetch = vi.spyOn(globalThis, 'fetch')
  })

  afterEach(() => {
    espiaFetch.mockRestore()
  })

  it('envía el token guardado en la cabecera Authorization', async () => {
    sessionStorage.setItem('token', 'token-de-prueba')
    espiaFetch.mockResolvedValue(respuesta(200, [{ id: 1, nombre: 'Consulta' }]))

    const servicios = await listarServicios()

    const [url, opciones] = espiaFetch.mock.calls[0]
    expect(url).toMatch(/\/servicios$/)
    expect(opciones.headers.Authorization).toBe('Bearer token-de-prueba')
    expect(servicios).toEqual([{ id: 1, nombre: 'Consulta' }])
  })

  it('lanza el mensaje de error que devuelve el backend', async () => {
    espiaFetch.mockResolvedValue(respuesta(409, { error: 'El código SV001 ya existe' }))

    await expect(listarServicios()).rejects.toThrow('El código SV001 ya existe')
  })

  it('elimina con el método DELETE y no espera cuerpo en la respuesta 204', async () => {
    espiaFetch.mockResolvedValue(respuesta(204))

    const resultado = await eliminarServicio(7)

    const [url, opciones] = espiaFetch.mock.calls[0]
    expect(url).toMatch(/\/servicios\/7$/)
    expect(opciones.method).toBe('DELETE')
    expect(resultado).toBeNull()
  })

  it('avisa cuando el backend no está disponible', async () => {
    espiaFetch.mockRejectedValue(new TypeError('Failed to fetch'))

    await expect(listarServicios()).rejects.toThrow('No fue posible conectar con el servidor')
  })

  it('con un 401 y token emite "sesion-expirada" para cerrar la sesión', async () => {
    sessionStorage.setItem('token', 'token-vencido')
    espiaFetch.mockResolvedValue(respuesta(401))
    const alExpirar = vi.fn()
    window.addEventListener('sesion-expirada', alExpirar)

    await expect(listarServicios()).rejects.toThrow('Tu sesión expiró')
    expect(alExpirar).toHaveBeenCalledTimes(1)

    window.removeEventListener('sesion-expirada', alExpirar)
  })

  it('con un 403 informa que el rol no tiene permiso', async () => {
    espiaFetch.mockResolvedValue(respuesta(403))

    await expect(eliminarServicio(7)).rejects.toThrow('No tienes permisos para realizar esta acción.')
  })
})

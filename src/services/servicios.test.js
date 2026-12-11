import { vi } from 'vitest'
import { login, registro, renovar } from './authService'
import { cambiarEstadoCita, crearCita, listarCitas, listarMisCitas, reagendarCita } from './citaService'
import { actualizarFicha, crearFicha, listarFichas, listarMisFichas } from './fichaService'
import { buscarPaciente, crearPaciente, listarPacientes } from './pacienteService'
import { reporteAtenciones } from './reporteService'
import { actualizarServicio, buscarServicio, crearServicio } from './servicioService'
import { actualizarUsuario, crearUsuario, listarUsuarios } from './usuarioService'

// Cada servicio debe llamar a la ruta y al método que expone el backend (ver Swagger)
const casos = [
  ['login', () => login({ correo: 'a@b.cl' }), 'POST', '/auth/login'],
  ['registro', () => registro({ nombre: 'Ana' }), 'POST', '/auth/registro'],
  ['listarUsuarios', () => listarUsuarios(), 'GET', '/usuarios'],
  ['crearUsuario', () => crearUsuario({ nombre: 'Ana' }), 'POST', '/usuarios'],
  ['actualizarUsuario', () => actualizarUsuario(3, { activo: false }), 'PUT', '/usuarios/3'],
  ['listarCitas', () => listarCitas(), 'GET', '/citas'],
  ['listarMisCitas', () => listarMisCitas(), 'GET', '/citas/mias'],
  ['crearCita', () => crearCita({ mascota: 'Firulais' }), 'POST', '/citas'],
  ['cambiarEstadoCita', () => cambiarEstadoCita(7, 'CONFIRMADA'), 'PUT', '/citas/7/estado'],
  ['reagendarCita', () => reagendarCita(7, '2027-01-15', '10:00'), 'PUT', '/citas/7/reagendar'],
  ['listarFichas', () => listarFichas(), 'GET', '/fichas'],
  ['listarFichas por paciente', () => listarFichas(4), 'GET', '/fichas?pacienteId=4'],
  ['listarMisFichas', () => listarMisFichas(), 'GET', '/fichas/mias'],
  ['crearFicha', () => crearFicha({ motivo: 'Control' }), 'POST', '/fichas'],
  ['actualizarFicha', () => actualizarFicha(2, { motivo: 'Control' }), 'PUT', '/fichas/2'],
  ['listarPacientes', () => listarPacientes(), 'GET', '/pacientes'],
  ['buscarPaciente', () => buscarPaciente(4), 'GET', '/pacientes/4'],
  ['crearPaciente', () => crearPaciente({ nombre: 'Firulais' }), 'POST', '/pacientes'],
  ['reporteAtenciones', () => reporteAtenciones('2026-01-01', '2026-12-31'), 'GET', '/reportes/atenciones?desde=2026-01-01&hasta=2026-12-31'],
  ['buscarServicio', () => buscarServicio(1), 'GET', '/servicios/1'],
  ['crearServicio', () => crearServicio({ codigo: 'SV099' }), 'POST', '/servicios'],
  ['actualizarServicio', () => actualizarServicio(1, { precio: 18000 }), 'PUT', '/servicios/1'],
]

describe('servicios del frontend', () => {
  let espiaFetch

  beforeEach(() => {
    sessionStorage.clear()
    espiaFetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true, status: 200, json: async () => ({}) })
  })

  afterEach(() => espiaFetch.mockRestore())

  it.each(casos)('%s llama a %s %s', async (_, llamar, metodo, ruta) => {
    await llamar()

    const [url, opciones] = espiaFetch.mock.calls[0]
    expect(url.endsWith(ruta)).toBe(true)
    expect(opciones.method ?? 'GET').toBe(metodo)
  })

  it('envía los datos como JSON en el cuerpo', async () => {
    await crearCita({ mascota: 'Firulais', hora: '10:00' })

    expect(JSON.parse(espiaFetch.mock.calls[0][1].body)).toEqual({ mascota: 'Firulais', hora: '10:00' })
  })

  it('renovar usa el token recibido y no el guardado en la sesión', async () => {
    sessionStorage.setItem('token', 'token-viejo')

    await renovar('token-nuevo')

    expect(espiaFetch.mock.calls[0][1].headers.Authorization).toBe('Bearer token-nuevo')
  })
})

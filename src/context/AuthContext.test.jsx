import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { login } from '../services/authService'
import { AuthProvider, useAuth } from './AuthContext'

vi.mock('../services/authService', () => ({ login: vi.fn(), registro: vi.fn(), renovar: vi.fn() }))

// Token de prueba que vence en una hora; la firma no importa porque el frontend solo lee "exp"
const exp = Math.floor(Date.now() / 1000) + 3600
const token = `cabecera.${btoa(JSON.stringify({ exp }))}.firma`

function UsuarioActual() {
  const { sesion, iniciarSesion } = useAuth()
  return sesion
    ? <p>{sesion.nombre} · {sesion.rol}</p>
    : <button onClick={() => iniciarSesion({ correo: 'ana@correo.cl', password: 'secreta' })}>Entrar</button>
}

const mostrar = () => render(<AuthProvider><UsuarioActual /></AuthProvider>)

describe('AuthContext', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  it('mantiene la sesión al recargar y nunca guarda la contraseña', async () => {
    login.mockResolvedValue({ token, correo: 'ana@correo.cl', nombre: 'Ana', rol: 'CLIENTE' })
    const { unmount } = mostrar()

    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText('Ana · CLIENTE')).toBeInTheDocument()
    expect(sessionStorage.getItem('token')).toBe(token)
    expect(sessionStorage.getItem('usuario')).not.toContain('secreta')

    unmount()
    mostrar()
    expect(screen.getByText('Ana · CLIENTE')).toBeInTheDocument()
  })

  it('cierra la sesión y borra el token cuando el backend la da por expirada', async () => {
    login.mockResolvedValue({ token, correo: 'ana@correo.cl', nombre: 'Ana', rol: 'CLIENTE' })
    mostrar()
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    await screen.findByText('Ana · CLIENTE')

    // api.js emite este evento cuando recibe un 401
    act(() => window.dispatchEvent(new Event('sesion-expirada')))

    expect(screen.getByRole('button', { name: 'Entrar' })).toBeInTheDocument()
    expect(sessionStorage.getItem('token')).toBeNull()
  })
})

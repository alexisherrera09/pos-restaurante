import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { SesionActiva, Sucursal, Usuario } from '@/types'
import { UserRole } from '@/types'
import { useStorage } from '@/composables/useStorage'

const SESSION_KEY = 'pos_sesion'
const USERS_KEY = 'pos_usuarios'
const SUCURSALES_KEY = 'pos_sucursales'

function nowIso(): string {
  return new Date().toISOString()
}

function addHours(date: Date, hours: number): Date {
  return new Date(date.getTime() + hours * 60 * 60 * 1000)
}

export const useAuthStore = defineStore('auth', () => {
  const sessionStorage = useStorage<SesionActiva | null>(SESSION_KEY)
  const usersStorage = useStorage<Usuario[]>(USERS_KEY)
  const sucStorage = useStorage<Sucursal[]>(SUCURSALES_KEY)

  const sesion = ref<SesionActiva | null>(sessionStorage.read(null))

  const isAuthenticated = computed(() => {
    if (!sesion.value) return false
    return new Date(sesion.value.expiraEn).getTime() > Date.now()
  })

  const rol = computed(() => sesion.value?.rol ?? null)

  function getSucursales(): Sucursal[] {
    return sucStorage.read([])
  }

  function getUsuarios(): Usuario[] {
    return usersStorage.read([])
  }

  function saveUsuarios(next: Usuario[]): void {
    usersStorage.write(next)
  }

  function touchSession(): void {
    if (!sesion.value) return
    // Expira después de 8 horas de inactividad (se renueva con actividad)
    const expiraEn = addHours(new Date(), 8).toISOString()
    sesion.value = { ...sesion.value, expiraEn }
    sessionStorage.write(sesion.value)
  }

  function logout(): void {
    sesion.value = null
    sessionStorage.write(null)
  }

  function login(params: { usuario: string; password: string; sucursalId: string }): { ok: true } | { ok: false; message: string } {
    const usuario = params.usuario.trim()
    const password = params.password
    const sucursalId = params.sucursalId

    if (usuario.length < 3) return { ok: false, message: 'Ingresa tu usuario' }
    if (password.length < 4) return { ok: false, message: 'Ingresa tu contraseña' }
    if (!sucursalId) return { ok: false, message: 'Selecciona una sucursal' }

    const usuarios = getUsuarios()
    const sucursales = getSucursales()
    const userIdx = usuarios.findIndex((u) => u.usuario === usuario)
    if (userIdx < 0) return { ok: false, message: 'Usuario o contraseña incorrectos' }

    const user = usuarios[userIdx]!
    if (!user.activo) return { ok: false, message: 'Usuario desactivado' }

    if (user.bloqueadoHasta && new Date(user.bloqueadoHasta).getTime() > Date.now()) {
      return { ok: false, message: 'Usuario bloqueado temporalmente. Intenta más tarde.' }
    }

    // Regla: selector de sucursal solo muestra sucursales asignadas al usuario
    if (user.sucursalId !== sucursalId) return { ok: false, message: 'Sucursal no autorizada para este usuario' }

    const passwordOk = user.passwordHash === password
    if (!passwordOk) {
      const next = { ...user, intentosFallidos: (user.intentosFallidos ?? 0) + 1 }
      // Regla: 5 intentos fallidos => bloqueo 15 min
      if (next.intentosFallidos >= 5) {
        next.intentosFallidos = 0
        next.bloqueadoHasta = new Date(Date.now() + 15 * 60 * 1000).toISOString()
      }
      const updated = [...usuarios]
      updated[userIdx] = next
      saveUsuarios(updated)
      return { ok: false, message: 'Usuario o contraseña incorrectos' }
    }

    // Reset fallos/bloqueo
    const updated = [...usuarios]
    updated[userIdx] = { ...user, intentosFallidos: 0, bloqueadoHasta: undefined }
    saveUsuarios(updated)

    const sucursal = sucursales.find((s) => s.id === sucursalId)
    const iniciadaEn = nowIso()
    const expiraEn = addHours(new Date(), 8).toISOString()

    const nuevaSesion: SesionActiva = {
      usuarioId: user.id,
      nombre: user.nombre,
      rol: user.rol ?? UserRole.CAJERO,
      sucursalId,
      sucursalNombre: sucursal?.nombre ?? 'Sucursal',
      iniciadaEn,
      expiraEn,
    }

    sesion.value = nuevaSesion
    sessionStorage.write(nuevaSesion)
    return { ok: true }
  }

  return {
    sesion,
    rol,
    isAuthenticated,
    login,
    logout,
    touchSession,
    getSucursales,
  }
})


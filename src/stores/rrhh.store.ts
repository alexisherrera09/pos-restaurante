import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Empleado, Usuario } from '@/types'
import { UserRole } from '@/types'
import { useStorage } from '@/composables/useStorage'
import { useAuthStore } from './auth.store'

const EMPLEADOS_KEY = 'pos_empleados'

function nowIso(): string {
  return new Date().toISOString()
}

function generateId(): string {
  return `emp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export const useRRHHStore = defineStore('rrhh', () => {
  const empleadosStorage = useStorage<Empleado[]>(EMPLEADOS_KEY)
  const empleados = ref<Empleado[]>(empleadosStorage.read([]))

  const empleadosActivos = computed(() => empleados.value.filter((e) => e.activo))

  const empleadosPorRol = computed(() => {
    const grouped: Record<UserRole, Empleado[]> = {
      [UserRole.ADMIN]: [],
      [UserRole.GERENTE]: [],
      [UserRole.CAJERO]: [],
      [UserRole.MESERO]: [],
      [UserRole.COCINERO]: [],
      [UserRole.REPARTIDOR]: [],
    }

    empleados.value.forEach((e) => {
      grouped[e.rol].push(e)
    })

    return grouped
  })

  function getEmpleadoById(id: string): Empleado | undefined {
    return empleados.value.find((e) => e.id === id)
  }

  function getEmpleadoPorUsuarioId(usuarioId: string): Empleado | undefined {
    return empleados.value.find((e) => e.usuarioId === usuarioId)
  }

  function crearEmpleado(data: {
    nombre: string
    telefono: string
    correo?: string
    rol: UserRole
    sucursalId: string
    comisionPorcentaje?: number
    usuarioId: string
  }): string {
    const empleadoId = generateId()
    const nuevoEmpleado: Empleado = {
      id: empleadoId,
      usuarioId: data.usuarioId,
      nombre: data.nombre,
      telefono: data.telefono,
      correo: data.correo,
      rol: data.rol,
      sucursalId: data.sucursalId,
      comisionPorcentaje: data.comisionPorcentaje,
      activo: true,
      creadoEn: nowIso(),
    }

    empleados.value.push(nuevoEmpleado)
    empleadosStorage.write(empleados.value)

    return empleadoId
  }

  function actualizarEmpleado(id: string, updates: Partial<Empleado>): void {
    const index = empleados.value.findIndex((e) => e.id === id)
    if (index === -1) return
    const empleado = empleados.value[index]
    empleados.value[index] = { ...empleado, ...updates } as Empleado
    empleadosStorage.write(empleados.value)
  }

  function desactivarEmpleado(id: string): void {
    actualizarEmpleado(id, { activo: false })
  }

  function activarEmpleado(id: string): void {
    actualizarEmpleado(id, { activo: true })
  }

  function cargarEmpleados(): void {
    empleados.value = empleadosStorage.read([])
  }

  return {
    empleados,
    empleadosActivos,
    empleadosPorRol,
    getEmpleadoById,
    getEmpleadoPorUsuarioId,
    crearEmpleado,
    actualizarEmpleado,
    desactivarEmpleado,
    activarEmpleado,
    cargarEmpleados,
  }
})

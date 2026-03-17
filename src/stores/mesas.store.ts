import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Mesa, Orden } from '@/types'
import { MesaStatus, OrdenStatus } from '@/types'
import { useStorage } from '@/composables/useStorage'
import { useAuthStore } from './auth.store'
import { useOrdenesStore } from './ordenes.store'

const MESAS_KEY = 'pos_mesas'

export const useMesasStore = defineStore('mesas', () => {
  const mesasStorage = useStorage<Mesa[]>(MESAS_KEY)
  const mesas = ref<Mesa[]>(mesasStorage.read([]))

  const mesasDisponibles = computed(() =>
    mesas.value.filter((m) => m.status === MesaStatus.DISPONIBLE && m.activa)
  )

  const mesasOcupadas = computed(() =>
    mesas.value.filter((m) => m.status === MesaStatus.OCUPADA && m.activa)
  )

  const mesasPorLimpiar = computed(() =>
    mesas.value.filter((m) => m.status === MesaStatus.POR_LIMPIAR && m.activa)
  )

  const mesasPorZona = computed(() => {
    const grouped: Record<string, Mesa[]> = {}
    for (const mesa of mesas.value) {
      const zona = mesa?.zona
      if (zona && mesa) {
        if (!grouped[zona]) grouped[zona] = []
        grouped[zona].push(mesa)
      }
    }
    return grouped
  })

  function getMesas(): Mesa[] {
    return mesas.value
  }

  function getMesaById(id: string): Mesa | undefined {
    return mesas.value.find((m) => m.id === id)
  }

  function getMesaByNumero(numero: number, sucursalId: string): Mesa | undefined {
    const mesa = mesas.value.find(
      (m) => m.numero === numero && m.sucursalId === sucursalId && m.activa
    )
    return mesa
  }

  function actualizarMesa(id: string, updates: Partial<Mesa>): void {
    const index = mesas.value.findIndex((m) => m.id === id)
    if (index === -1) return
    const mesa = mesas.value[index]
    mesas.value[index] = { ...mesa, ...updates } as Mesa
    mesasStorage.write(mesas.value)
  }

  function cambiarEstadoMesa(id: string, nuevoEstado: MesaStatus): void {
    actualizarMesa(id, { status: nuevoEstado })
  }

  function marcarComoDisponible(id: string): void {
    cambiarEstadoMesa(id, MesaStatus.DISPONIBLE)
  }

  function abrirMesa(
    id: string,
    personas: number,
    meseroId: string
  ): { success: boolean; ordenId?: string; error?: string } {
    const mesa = getMesaById(id)
    if (!mesa) return { success: false, error: 'Mesa no encontrada' }
    if (mesa.status !== MesaStatus.DISPONIBLE) {
      return { success: false, error: 'Esta mesa ya está ocupada' }
    }

    const ordenesStore = useOrdenesStore()
    const ordenId = ordenesStore.crearOrden({
      mesaId: id,
      mesaNumero: mesa.numero,
      meseroId,
      sucursalId: mesa.sucursalId,
      personas,
    })

    cambiarEstadoMesa(id, MesaStatus.OCUPADA)

    return { success: true, ordenId }
  }

  function cerrarMesa(id: string): void {
    cambiarEstadoMesa(id, MesaStatus.POR_LIMPIAR)
  }

  function cargarMesas(): void {
    mesas.value = mesasStorage.read([])
  }

  return {
    mesas,
    mesasDisponibles,
    mesasOcupadas,
    mesasPorLimpiar,
    mesasPorZona,
    getMesas,
    getMesaById,
    getMesaByNumero,
    actualizarMesa,
    cambiarEstadoMesa,
    marcarComoDisponible,
    abrirMesa,
    cerrarMesa,
    cargarMesas,
  }
})

import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Cliente, MovimientoPuntos } from '@/types'
import { useStorage } from '@/composables/useStorage'

const CLIENTES_KEY = 'pos_clientes'
const MOVIMIENTOS_PUNTOS_KEY = 'pos_movimientos_puntos'

function nowIso(): string {
  return new Date().toISOString()
}

function generateId(): string {
  return `cl_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export const useClientesStore = defineStore('clientes', () => {
  const clientesStorage = useStorage<Cliente[]>(CLIENTES_KEY)
  const movimientosStorage = useStorage<MovimientoPuntos[]>(MOVIMIENTOS_PUNTOS_KEY)

  const clientes = ref<Cliente[]>(clientesStorage.read([]))
  const movimientosPuntos = ref<MovimientoPuntos[]>(movimientosStorage.read([]))

  const clientesConFiado = computed(() =>
    clientes.value.filter((c) => c.creditoHabilitado && c.saldoCredito > 0)
  )

  function getClienteById(id: string): Cliente | undefined {
    return clientes.value.find((c) => c.id === id)
  }

  function buscarCliente(query: string): Cliente[] {
    const q = query.toLowerCase().trim()
    if (!q) return []

    return clientes.value.filter(
      (c) =>
        c.nombre.toLowerCase().includes(q) ||
        c.telefono.includes(q) ||
        (c.rfc && c.rfc.toLowerCase().includes(q))
    )
  }

  function crearCliente(data: {
    nombre: string
    telefono: string
    correo?: string
    rfc?: string
    direccion?: string
    creditoHabilitado?: boolean
    limiteCredito?: number
    notas?: string
  }): string {
    const clienteId = generateId()
    const nuevoCliente: Cliente = {
      id: clienteId,
      nombre: data.nombre,
      telefono: data.telefono,
      correo: data.correo,
      rfc: data.rfc,
      direccion: data.direccion,
      puntos: 0,
      creditoHabilitado: data.creditoHabilitado ?? false,
      limiteCredito: data.limiteCredito ?? 0,
      saldoCredito: 0,
      notas: data.notas,
      creadoEn: nowIso(),
    }

    clientes.value.push(nuevoCliente)
    clientesStorage.write(clientes.value)

    return clienteId
  }

  function actualizarCliente(id: string, updates: Partial<Cliente>): void {
    const index = clientes.value.findIndex((c) => c.id === id)
    if (index === -1) return
    const cliente = clientes.value[index]
    clientes.value[index] = { ...cliente, ...updates } as Cliente
    clientesStorage.write(clientes.value)
  }

  function agregarFiado(clienteId: string, monto: number): { success: boolean; error?: string } {
    const cliente = getClienteById(clienteId)
    if (!cliente) return { success: false, error: 'Cliente no encontrado' }
    if (!cliente.creditoHabilitado) {
      return { success: false, error: 'Cliente no tiene crédito habilitado' }
    }

    const nuevoSaldo = cliente.saldoCredito + monto
    if (nuevoSaldo > cliente.limiteCredito) {
      return {
        success: false,
        error: `El monto excede el límite de crédito (${cliente.limiteCredito})`,
      }
    }

    cliente.saldoCredito = nuevoSaldo
    clientesStorage.write(clientes.value)

    return { success: true }
  }

  function abonarFiado(clienteId: string, monto: number): { success: boolean; error?: string } {
    const cliente = getClienteById(clienteId)
    if (!cliente) return { success: false, error: 'Cliente no encontrado' }

    cliente.saldoCredito = Math.max(0, cliente.saldoCredito - monto)
    clientesStorage.write(clientes.value)

    return { success: true }
  }

  function acumularPuntos(
    clienteId: string,
    puntos: number,
    ordenId?: string,
    descripcion?: string
  ): void {
    const cliente = getClienteById(clienteId)
    if (!cliente) return

    cliente.puntos += puntos
    cliente.ultimaVisita = nowIso()
    clientesStorage.write(clientes.value)

    const movimiento: MovimientoPuntos = {
      id: `mov_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      clienteId,
      tipo: 'acumulo',
      puntos,
      ordenId,
      descripcion: descripcion || `Acumulación de ${puntos} puntos`,
      fecha: nowIso(),
    }

    movimientosPuntos.value.push(movimiento)
    movimientosStorage.write(movimientosPuntos.value)
  }

  function canjearPuntos(
    clienteId: string,
    puntos: number,
    ordenId?: string
  ): { success: boolean; error?: string } {
    const cliente = getClienteById(clienteId)
    if (!cliente) return { success: false, error: 'Cliente no encontrado' }

    if (cliente.puntos < puntos) {
      return { success: false, error: 'Puntos insuficientes' }
    }

    cliente.puntos -= puntos
    clientesStorage.write(clientes.value)

    const movimiento: MovimientoPuntos = {
      id: `mov_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      clienteId,
      tipo: 'canje',
      puntos: -puntos,
      ordenId,
      descripcion: `Canje de ${puntos} puntos`,
      fecha: nowIso(),
    }

    movimientosPuntos.value.push(movimiento)
    movimientosStorage.write(movimientosPuntos.value)

    return { success: true }
  }

  function getMovimientosPuntos(clienteId: string): MovimientoPuntos[] {
    return movimientosPuntos.value
      .filter((m) => m.clienteId === clienteId)
      .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
  }

  function cargarClientes(): void {
    clientes.value = clientesStorage.read([])
    movimientosPuntos.value = movimientosStorage.read([])
  }

  return {
    clientes,
    movimientosPuntos,
    clientesConFiado,
    getClienteById,
    buscarCliente,
    crearCliente,
    actualizarCliente,
    agregarFiado,
    abonarFiado,
    acumularPuntos,
    canjearPuntos,
    getMovimientosPuntos,
    cargarClientes,
  }
})

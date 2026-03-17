import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { ItemOrden, Orden, Platillo } from '@/types'
import { OrdenStatus, PlatilloStatus } from '@/types'
import { useStorage } from '@/composables/useStorage'
import { useMenuStore } from './menu.store'

const ORDENES_KEY = 'pos_ordenes'

function generateId(): string {
  return `ord_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

function nowIso(): string {
  return new Date().toISOString()
}

export const useOrdenesStore = defineStore('ordenes', () => {
  const ordenesStorage = useStorage<Orden[]>(ORDENES_KEY)
  const ordenes = ref<Orden[]>(ordenesStorage.read([]))

  const ordenesActivas = computed(() =>
    ordenes.value.filter(
      (o) =>
        o.status === OrdenStatus.ABIERTA ||
        o.status === OrdenStatus.EN_COCINA ||
        o.status === OrdenStatus.LISTA
    )
  )

  const ordenesPorMesa = computed(() => {
    const grouped: Record<string, Orden[]> = {}
    for (const orden of ordenes.value) {
      const mesaId = orden?.mesaId
      if (mesaId && orden) {
        if (!grouped[mesaId]) grouped[mesaId] = []
        grouped[mesaId].push(orden)
      }
    }
    return grouped
  })

  function getOrdenById(id: string): Orden | undefined {
    return ordenes.value.find((o) => o.id === id)
  }

  function getOrdenActivaPorMesa(mesaId: string): Orden | undefined {
    return ordenes.value.find(
      (o) =>
        o.mesaId === mesaId &&
        (o.status === OrdenStatus.ABIERTA ||
          o.status === OrdenStatus.EN_COCINA ||
          o.status === OrdenStatus.LISTA)
    )
  }

  function crearOrden(data: {
    mesaId?: string
    mesaNumero?: number
    meseroId: string
    sucursalId: string
    personas?: number
    clienteId?: string
  }): string {
    const ordenId = generateId()
    const nuevaOrden: Orden = {
      id: ordenId,
      mesaId: data.mesaId,
      mesaNumero: data.mesaNumero,
      clienteId: data.clienteId,
      meseroId: data.meseroId,
      sucursalId: data.sucursalId,
      items: [],
      status: OrdenStatus.ABIERTA,
      subtotal: 0,
      descuento: 0,
      iva: 0,
      total: 0,
      propina: 0,
      pagos: [],
      rondas: 0,
      abiertaEn: nowIso(),
    }
    ordenes.value.push(nuevaOrden)
    ordenesStorage.write(ordenes.value)
    return ordenId
  }

  function agregarItem(
    ordenId: string,
    platilloId: string,
    cantidad: number,
    modificadores: string[],
    notaEspecial?: string
  ): { success: boolean; error?: string } {
    const orden = getOrdenById(ordenId)
    if (!orden) return { success: false, error: 'Orden no encontrada' }

    const menuStore = useMenuStore()
    const platillo = menuStore.getPlatilloById(platilloId)
    if (!platillo || !platillo.activo || !platillo.disponible) {
      return { success: false, error: 'Platillo no disponible' }
    }

    const itemId = `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const nuevoItem: ItemOrden = {
      id: itemId,
      platilloId,
      platilloNombre: platillo.nombre,
      precioUnitario: platillo.precio,
      cantidad,
      modificadores,
      notaEspecial,
      status: PlatilloStatus.PENDIENTE,
    }

    orden.items.push(nuevoItem)
    recalcularTotales(orden)
    ordenesStorage.write(ordenes.value)

    return { success: true }
  }

  function eliminarItem(ordenId: string, itemId: string): { success: boolean; error?: string } {
    const orden = getOrdenById(ordenId)
    if (!orden) return { success: false, error: 'Orden no encontrada' }

    const item = orden.items.find((i) => i.id === itemId)
    if (!item) return { success: false, error: 'Item no encontrado' }

    // Solo se pueden eliminar items pendientes (no enviados a cocina)
    if (item.status !== PlatilloStatus.PENDIENTE) {
      return {
        success: false,
        error: 'No se puede eliminar un platillo ya enviado a cocina',
      }
    }

    orden.items = orden.items.filter((i) => i.id !== itemId)
    recalcularTotales(orden)
    ordenesStorage.write(ordenes.value)

    return { success: true }
  }

  function enviarACocina(ordenId: string): { success: boolean; error?: string } {
    const orden = getOrdenById(ordenId)
    if (!orden) return { success: false, error: 'Orden no encontrada' }

    const itemsPendientes = orden.items.filter((i) => i.status === PlatilloStatus.PENDIENTE)
    if (itemsPendientes.length === 0) {
      return { success: false, error: 'No hay items para enviar a cocina' }
    }

    itemsPendientes.forEach((item) => {
      item.status = PlatilloStatus.EN_PREPARACION
      item.enviadoACocinaEn = nowIso()
    })

    orden.rondas += 1
    orden.status = OrdenStatus.EN_COCINA
    ordenesStorage.write(ordenes.value)

    return { success: true }
  }

  function marcarPlatilloListo(ordenId: string, itemId: string): void {
    const orden = getOrdenById(ordenId)
    if (!orden) return

    const item = orden.items.find((i) => i.id === itemId)
    if (item) {
      item.status = PlatilloStatus.LISTO
    }

    // Si todos los items están listos, la orden está lista
    const todosListos = orden.items.every(
      (i) => i.status === PlatilloStatus.LISTO || i.status === PlatilloStatus.ENTREGADO
    )
    if (todosListos && orden.status === OrdenStatus.EN_COCINA) {
      orden.status = OrdenStatus.LISTA
    }

    ordenesStorage.write(ordenes.value)
  }

  function marcarMesaLista(ordenId: string): void {
    const orden = getOrdenById(ordenId)
    if (!orden) return

    orden.items.forEach((item) => {
      if (item.status === PlatilloStatus.LISTO) {
        item.status = PlatilloStatus.ENTREGADO
      }
    })

    orden.status = OrdenStatus.LISTA
    ordenesStorage.write(ordenes.value)
  }

  function aplicarDescuento(ordenId: string, descuento: number): void {
    const orden = getOrdenById(ordenId)
    if (!orden) return
    orden.descuento = descuento
    recalcularTotales(orden)
    ordenesStorage.write(ordenes.value)
  }

  function recalcularTotales(orden: Orden): void {
    orden.subtotal = orden.items.reduce(
      (sum, item) => sum + item.precioUnitario * item.cantidad,
      0
    )
    const subtotalConDescuento = orden.subtotal - orden.descuento
    orden.iva = subtotalConDescuento * 0.16 // IVA 16%
    orden.total = subtotalConDescuento + orden.iva
  }

  function actualizarOrden(id: string, updates: Partial<Orden>): void {
    const index = ordenes.value.findIndex((o) => o.id === id)
    if (index === -1) return
    const orden = ordenes.value[index]
    ordenes.value[index] = { ...orden, ...updates } as Orden
    if (updates.items) {
      recalcularTotales(ordenes.value[index])
    }
    ordenesStorage.write(ordenes.value)
  }

  function cargarOrdenes(): void {
    ordenes.value = ordenesStorage.read([])
  }

  return {
    ordenes,
    ordenesActivas,
    ordenesPorMesa,
    getOrdenById,
    getOrdenActivaPorMesa,
    crearOrden,
    agregarItem,
    eliminarItem,
    enviarACocina,
    marcarPlatilloListo,
    marcarMesaLista,
    aplicarDescuento,
    actualizarOrden,
    cargarOrdenes,
  }
})

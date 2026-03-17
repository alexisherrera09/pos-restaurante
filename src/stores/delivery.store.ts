import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { PedidoDelivery, ItemOrden } from '@/types'
import { DeliveryStatus } from '@/types'
import { useStorage } from '@/composables/useStorage'
import { useOrdenesStore } from './ordenes.store'

const DELIVERIES_KEY = 'pos_deliveries'

function nowIso(): string {
  return new Date().toISOString()
}

function generateId(): string {
  return `del_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export const useDeliveryStore = defineStore('delivery', () => {
  const deliveriesStorage = useStorage<PedidoDelivery[]>(DELIVERIES_KEY)
  const deliveries = ref<PedidoDelivery[]>(deliveriesStorage.read([]))

  const pedidosActivos = computed(() =>
    deliveries.value.filter(
      (p) =>
        p.status !== DeliveryStatus.ENTREGADO && p.status !== DeliveryStatus.CANCELADO
    )
  )

  const pedidosPorEstado = computed(() => {
    const grouped: Record<DeliveryStatus, PedidoDelivery[]> = {
      [DeliveryStatus.NUEVO]: [],
      [DeliveryStatus.EN_COCINA]: [],
      [DeliveryStatus.LISTO]: [],
      [DeliveryStatus.EN_CAMINO]: [],
      [DeliveryStatus.ENTREGADO]: [],
      [DeliveryStatus.CANCELADO]: [],
    }

    deliveries.value.forEach((p) => {
      grouped[p.status].push(p)
    })

    return grouped
  })

  function getPedidoById(id: string): PedidoDelivery | undefined {
    return deliveries.value.find((p) => p.id === id)
  }

  function crearPedido(data: {
    clienteId?: string
    clienteNombre: string
    clienteTelefono: string
    direccionEntrega: string
    referencias?: string
    items: ItemOrden[]
    metodoPago: string
    yaPago: boolean
    sucursalId: string
    costoEnvio: number
    notas?: string
  }): string {
    const pedidoId = generateId()
    const numero = deliveries.value.length + 1
    const numeroDelivery = `#${String(numero).padStart(3, '0')}`

    const subtotal = data.items.reduce(
      (sum, item) => sum + item.precioUnitario * item.cantidad,
      0
    )
    const total = subtotal + data.costoEnvio

    const nuevoPedido: PedidoDelivery = {
      id: pedidoId,
      numeroDelivery,
      clienteId: data.clienteId,
      clienteNombre: data.clienteNombre,
      clienteTelefono: data.clienteTelefono,
      direccionEntrega: data.direccionEntrega,
      referencias: data.referencias,
      items: data.items,
      status: DeliveryStatus.NUEVO,
      subtotal,
      costoEnvio: data.costoEnvio,
      total,
      metodoPago: data.metodoPago as any,
      yaPago: data.yaPago,
      sucursalId: data.sucursalId,
      creadoEn: nowIso(),
      notas: data.notas,
    }

    deliveries.value.push(nuevoPedido)
    deliveriesStorage.write(deliveries.value)

    return pedidoId
  }

  function cambiarEstado(
    id: string,
    nuevoEstado: DeliveryStatus
  ): { success: boolean; error?: string } {
    const pedido = getPedidoById(id)
    if (!pedido) return { success: false, error: 'Pedido no encontrado' }

    pedido.status = nuevoEstado

    if (nuevoEstado === DeliveryStatus.ENTREGADO) {
      pedido.entregadoEn = nowIso()
    }

    deliveriesStorage.write(deliveries.value)

    return { success: true }
  }

  function asignarRepartidor(
    id: string,
    repartidorId: string
  ): { success: boolean; error?: string } {
    const pedido = getPedidoById(id)
    if (!pedido) return { success: false, error: 'Pedido no encontrado' }

    // Verificar que el repartidor no tenga más de 3 pedidos activos
    const repartidorPedidos = deliveries.value.filter(
      (p) =>
        p.repartidorId === repartidorId &&
        p.status === DeliveryStatus.EN_CAMINO &&
        p.id !== id
    )

    if (repartidorPedidos.length >= 3) {
      return {
        success: false,
        error: 'El repartidor ya tiene 3 pedidos en camino',
      }
    }

    pedido.repartidorId = repartidorId
    pedido.status = DeliveryStatus.EN_CAMINO
    deliveriesStorage.write(deliveries.value)

    return { success: true }
  }

  function getPedidosPorRepartidor(repartidorId: string): PedidoDelivery[] {
    return deliveries.value.filter(
      (p) =>
        p.repartidorId === repartidorId &&
        (p.status === DeliveryStatus.EN_CAMINO || p.status === DeliveryStatus.LISTO)
    )
  }

  function cargarDeliveries(): void {
    deliveries.value = deliveriesStorage.read([])
  }

  return {
    deliveries,
    pedidosActivos,
    pedidosPorEstado,
    getPedidoById,
    crearPedido,
    cambiarEstado,
    asignarRepartidor,
    getPedidosPorRepartidor,
    cargarDeliveries,
  }
})

import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { OrdenCompra, Proveedor } from '@/types'
import { OrdenCompraStatus } from '@/types'
import { useStorage } from '@/composables/useStorage'
import { useInventarioStore } from './inventario.store'

const COMPRAS_KEY = 'pos_compras'
const PROVEEDORES_KEY = 'pos_proveedores'

function nowIso(): string {
  return new Date().toISOString()
}

function generateId(): string {
  return `oc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export const useComprasStore = defineStore('compras', () => {
  const comprasStorage = useStorage<OrdenCompra[]>(COMPRAS_KEY)
  const proveedoresStorage = useStorage<Proveedor[]>(PROVEEDORES_KEY)

  const ordenesCompra = ref<OrdenCompra[]>(comprasStorage.read([]))
  const proveedores = ref<Proveedor[]>(proveedoresStorage.read([]))

  const ordenesPendientes = computed(() =>
    ordenesCompra.value.filter(
      (o) => o.status === OrdenCompraStatus.BORRADOR || o.status === OrdenCompraStatus.ENVIADA
    )
  )

  function getOrdenById(id: string): OrdenCompra | undefined {
    return ordenesCompra.value.find((o) => o.id === id)
  }

  function getProveedorById(id: string): Proveedor | undefined {
    return proveedores.value.find((p) => p.id === id)
  }

  function crearOrdenCompra(data: {
    proveedorId: string
    sucursalId: string
    items: OrdenCompra['items']
    notas?: string
  }): string {
    const ordenId = generateId()
    const numero = ordenesCompra.value.length + 1
    const numeroOrden = `OC-${String(numero).padStart(3, '0')}`

    const total = data.items.reduce(
      (sum, item) => sum + item.precioUnitario * item.cantidadSolicitada,
      0
    )

    const nuevaOrden: OrdenCompra = {
      id: ordenId,
      numeroOrden,
      proveedorId: data.proveedorId,
      sucursalId: data.sucursalId,
      items: data.items,
      status: OrdenCompraStatus.BORRADOR,
      total,
      notas: data.notas,
      creadaEn: nowIso(),
    }

    ordenesCompra.value.push(nuevaOrden)
    comprasStorage.write(ordenesCompra.value)

    return ordenId
  }

  function enviarOrden(id: string): { success: boolean; error?: string } {
    const orden = getOrdenById(id)
    if (!orden) return { success: false, error: 'Orden no encontrada' }

    orden.status = OrdenCompraStatus.ENVIADA
    orden.enviadaEn = nowIso()
    comprasStorage.write(ordenesCompra.value)

    return { success: true }
  }

  function recibirOrden(
    id: string,
    itemsRecibidos: Array<{ ingredienteId: string; cantidadRecibida: number }>,
    usuarioId: string
  ): { success: boolean; error?: string } {
    const orden = getOrdenById(id)
    if (!orden) return { success: false, error: 'Orden no encontrada' }

    const inventarioStore = useInventarioStore()

    // Actualizar cantidades recibidas
    orden.items.forEach((item) => {
      const recibido = itemsRecibidos.find((r) => r.ingredienteId === item.ingredienteId)
      if (recibido) {
        item.cantidadRecibida = recibido.cantidadRecibida

        // Registrar entrada en inventario
        inventarioStore.registrarEntrada(
          item.ingredienteId,
          recibido.cantidadRecibida,
          usuarioId,
          id
        )
      }
    })

    orden.status = OrdenCompraStatus.RECIBIDA
    orden.recibidaEn = nowIso()
    comprasStorage.write(ordenesCompra.value)

    return { success: true }
  }

  function crearProveedor(data: {
    nombre: string
    contacto: string
    telefono: string
    correo?: string
    productos: string[]
  }): string {
    const proveedorId = `prov_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const nuevoProveedor: Proveedor = {
      id: proveedorId,
      nombre: data.nombre,
      contacto: data.contacto,
      telefono: data.telefono,
      correo: data.correo,
      productos: data.productos,
      activo: true,
      creadoEn: nowIso(),
    }

    proveedores.value.push(nuevoProveedor)
    proveedoresStorage.write(proveedores.value)

    return proveedorId
  }

  function actualizarOrden(id: string, updates: Partial<OrdenCompra>): void {
    const index = ordenesCompra.value.findIndex((o) => o.id === id)
    if (index === -1) return
    const orden = ordenesCompra.value[index]
    ordenesCompra.value[index] = { ...orden, ...updates } as OrdenCompra
    comprasStorage.write(ordenesCompra.value)
  }

  function cargarCompras(): void {
    ordenesCompra.value = comprasStorage.read([])
    proveedores.value = proveedoresStorage.read([])
  }

  return {
    ordenesCompra,
    proveedores,
    ordenesPendientes,
    getOrdenById,
    getProveedorById,
    crearOrdenCompra,
    enviarOrden,
    recibirOrden,
    crearProveedor,
    actualizarOrden,
    cargarCompras,
  }
})

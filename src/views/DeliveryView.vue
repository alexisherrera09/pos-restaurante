<template>

    <div class="p-6">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold">📦 Delivery</h1>
        <div class="flex gap-2">
          <AppButton @click="showNuevoPedido = true">+ Nuevo Pedido</AppButton>
          <AppButton variant="outline" @click="cargarDeliveries">🔄 Actualizar</AppButton>
        </div>
      </div>

      <div class="mb-4">
        <span class="text-sm text-gray-600">Activos: {{ pedidosActivos.length }}</span>
      </div>

      <div class="space-y-4">
        <div
          v-for="pedido in pedidosActivos"
          :key="pedido.id"
          class="bg-white rounded-lg p-4 border-2"
          :class="getStatusClass(pedido.status)"
        >
          <div class="flex justify-between items-start mb-2">
            <div>
              <div class="font-bold text-lg">{{ pedido.numeroDelivery }} · {{ pedido.clienteNombre }}</div>
              <div class="text-sm text-gray-600">📍 {{ pedido.direccionEntrega }}</div>
              <div class="text-sm text-gray-600">🕐 {{ formatTime(pedido.creadoEn) }}</div>
            </div>
            <AppBadge :variant="getStatusBadge(pedido.status)">{{ getStatusText(pedido.status) }}</AppBadge>
          </div>

          <div class="mb-2">
            <div v-for="item in pedido.items" :key="item.id" class="text-sm">
              {{ item.cantidad }}x {{ item.platilloNombre }}
            </div>
          </div>

          <div class="flex justify-between items-center">
            <div class="font-semibold">{{ formatCurrency(pedido.total) }}</div>
            <div class="flex gap-2">
              <AppButton
                v-if="pedido.status === 'nuevo'"
                size="sm"
                @click="handleAsignarRepartidor(pedido.id)"
              >
                Asignar Repartidor
              </AppButton>
              <AppButton
                v-if="pedido.status === 'en_camino'"
                size="sm"
                variant="success"
                @click="handleMarcarEntregado(pedido.id)"
              >
                ✅ Marcar Entregado
              </AppButton>
            </div>
          </div>
        </div>
      </div>
    </div>

    <AppModal :show="showNuevoPedido" title="Nuevo Pedido Delivery" @close="showNuevoPedido = false">
      <div class="space-y-4">
        <AppInput v-model="nuevoPedido.clienteNombre" label="Cliente" required />
        <AppInput v-model="nuevoPedido.clienteTelefono" label="Teléfono" required />
        <AppInput v-model="nuevoPedido.direccionEntrega" label="Dirección" required />
        <AppInput v-model="nuevoPedido.referencias" label="Referencias" />
        <AppSelect
          v-model="nuevoPedido.metodoPago"
          :options="metodosPago"
          label="Método de pago"
        />
        <div class="flex items-center gap-2">
          <input v-model="nuevoPedido.yaPago" type="checkbox" />
          <label>¿Ya pagó?</label>
        </div>
        <AppButton class="w-full" @click="handleCrearPedido">📦 Crear Pedido</AppButton>
      </div>
    </AppModal>

</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import type { ItemOrden } from '@/types'
import { DeliveryStatus } from '@/types'
import { useDeliveryStore } from '@/stores/delivery.store'
import { useAuthStore } from '@/stores/auth.store'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppSelect from '@/components/ui/AppSelect.vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppBadge from '@/components/ui/AppBadge.vue'
import { formatCurrency, formatTime } from '@/utils/formatters'

const toast = useToast()
const deliveryStore = useDeliveryStore()
const authStore = useAuthStore()

const showNuevoPedido = ref(false)
const nuevoPedido = ref({
  clienteNombre: '',
  clienteTelefono: '',
  direccionEntrega: '',
  referencias: '',
  metodoPago: 'Efectivo',
  yaPago: false,
})

const pedidosActivos = computed(() => deliveryStore.pedidosActivos)

const metodosPago = [
  { value: 'Efectivo', label: 'Efectivo' },
  { value: 'Tarjeta', label: 'Tarjeta' },
  { value: 'Transferencia', label: 'Transferencia' },
]

function getStatusText(status: DeliveryStatus): string {
  const map: Record<DeliveryStatus, string> = {
    nuevo: 'NUEVO',
    en_cocina: 'EN COCINA',
    listo: 'LISTO',
    en_camino: 'EN CAMINO',
    entregado: 'ENTREGADO',
    cancelado: 'CANCELADO',
  }
  return map[status] || status
}

function getStatusBadge(status: DeliveryStatus): 'primary' | 'warning' | 'success' | 'danger' {
  if (status === DeliveryStatus.ENTREGADO) return 'success'
  if (status === DeliveryStatus.EN_CAMINO) return 'primary'
  if (status === DeliveryStatus.NUEVO) return 'warning'
  return 'primary'
}

function getStatusClass(status: DeliveryStatus): string {
  if (status === DeliveryStatus.ENTREGADO) return 'border-green-500'
  if (status === DeliveryStatus.EN_CAMINO) return 'border-blue-500'
  if (status === DeliveryStatus.NUEVO) return 'border-yellow-500'
  return 'border-gray-300'
}

function handleCrearPedido() {
  if (!authStore.sesion) return

  const items: ItemOrden[] = [] // TODO: Agregar selector de platillos
  const costoEnvio = 35 // TODO: Obtener de configuración

  deliveryStore.crearPedido({
    clienteNombre: nuevoPedido.value.clienteNombre,
    clienteTelefono: nuevoPedido.value.clienteTelefono,
    direccionEntrega: nuevoPedido.value.direccionEntrega,
    referencias: nuevoPedido.value.referencias,
    items,
    metodoPago: nuevoPedido.value.metodoPago,
    yaPago: nuevoPedido.value.yaPago,
    sucursalId: authStore.sesion.sucursalId,
    costoEnvio,
  })

  toast.success('Pedido creado')
  showNuevoPedido.value = false
  nuevoPedido.value = {
    clienteNombre: '',
    clienteTelefono: '',
    direccionEntrega: '',
    referencias: '',
    metodoPago: 'Efectivo',
    yaPago: false,
  }
}

function handleAsignarRepartidor(pedidoId: string) {
  // TODO: Implementar selector de repartidor
  toast.info('Funcionalidad en desarrollo')
}

function handleMarcarEntregado(pedidoId: string) {
  deliveryStore.cambiarEstado(pedidoId, DeliveryStatus.ENTREGADO)
  toast.success('Pedido marcado como entregado')
}

function cargarDeliveries() {
  deliveryStore.cargarDeliveries()
}

onMounted(() => {
  cargarDeliveries()
})
</script>


<template>

    <div class="p-6">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold">🛒 Compras</h1>
        <AppButton @click="showNuevaOrden = true">+ Nueva Orden</AppButton>
      </div>

      <div class="bg-white rounded-lg overflow-hidden">
        <table class="w-full">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 text-left text-sm font-semibold"># Orden</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Proveedor</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Monto</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Estado</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Fecha</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="orden in ordenesCompra" :key="orden.id" class="hover:bg-gray-50">
              <td class="px-4 py-3 font-semibold">{{ orden.numeroOrden }}</td>
              <td class="px-4 py-3">{{ getProveedorNombre(orden.proveedorId) }}</td>
              <td class="px-4 py-3">{{ formatCurrency(orden.total) }}</td>
              <td class="px-4 py-3">
                <AppBadge :variant="getStatusBadge(orden.status)">
                  {{ getStatusText(orden.status) }}
                </AppBadge>
              </td>
              <td class="px-4 py-3">{{ formatDate(orden.creadaEn) }}</td>
              <td class="px-4 py-3">
                <div class="flex gap-2">
                  <AppButton
                    v-if="orden.status === 'borrador'"
                    size="sm"
                    @click="enviarOrden(orden.id)"
                  >
                    Enviar
                  </AppButton>
                  <AppButton
                    v-if="orden.status === 'enviada'"
                    size="sm"
                    variant="success"
                    @click="recibirOrden(orden.id)"
                  >
                    Recibir
                  </AppButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <AppModal :show="showNuevaOrden" title="Nueva Orden de Compra" @close="showNuevaOrden = false">
      <div class="space-y-4">
        <AppSelect
          v-model="nuevaOrden.proveedorId"
          :options="proveedoresOptions"
          label="Proveedor"
          required
        />
        <AppButton class="w-full" @click="handleCrearOrden">Crear Orden</AppButton>
      </div>
    </AppModal>

</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { OrdenCompraStatus } from '@/types'
import { useComprasStore } from '@/stores/compras.store'
import { useAuthStore } from '@/stores/auth.store'
import AppButton from '@/components/ui/AppButton.vue'
import AppSelect from '@/components/ui/AppSelect.vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppBadge from '@/components/ui/AppBadge.vue'
import { formatCurrency, formatDate } from '@/utils/formatters'

const toast = useToast()
const comprasStore = useComprasStore()
const authStore = useAuthStore()

const showNuevaOrden = ref(false)
const nuevaOrden = ref({
  proveedorId: '',
})

const ordenesCompra = computed(() => comprasStore.ordenesCompra)
const proveedores = computed(() => comprasStore.proveedores.filter((p) => p.activo))

const proveedoresOptions = computed(() =>
  proveedores.value.map((p) => ({ value: p.id, label: p.nombre }))
)

function getProveedorNombre(id: string): string {
  const proveedor = comprasStore.getProveedorById(id)
  return proveedor?.nombre || 'N/A'
}

function getStatusText(status: OrdenCompraStatus): string {
  const map: Record<OrdenCompraStatus, string> = {
    borrador: 'Borrador',
    enviada: 'Enviada',
    recibida: '✅ Recibida',
    cancelada: 'Cancelada',
  }
  return map[status] || status
}

function getStatusBadge(status: OrdenCompraStatus): 'primary' | 'warning' | 'success' | 'danger' {
  if (status === OrdenCompraStatus.RECIBIDA) return 'success'
  if (status === OrdenCompraStatus.ENVIADA) return 'warning'
  return 'primary'
}

function handleCrearOrden() {
  if (!authStore.sesion || !nuevaOrden.value.proveedorId) {
    toast.error('Selecciona un proveedor')
    return
  }

  comprasStore.crearOrdenCompra({
    proveedorId: nuevaOrden.value.proveedorId,
    sucursalId: authStore.sesion.sucursalId,
    items: [], // TODO: Agregar selector de items
  })

  toast.success('Orden creada')
  showNuevaOrden.value = false
  nuevaOrden.value = { proveedorId: '' }
}

function enviarOrden(id: string) {
  comprasStore.enviarOrden(id)
  toast.success('Orden enviada')
}

function recibirOrden(id: string) {
  if (!authStore.sesion) return
  // TODO: Implementar modal de recepción con cantidades
  toast.info('Funcionalidad en desarrollo')
}

onMounted(() => {
  comprasStore.cargarCompras()
})
</script>


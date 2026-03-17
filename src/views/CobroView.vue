<template>
    <div class="p-6 max-w-6xl mx-auto">
      <h1 class="text-2xl font-bold mb-6">Cobro · Mesa {{ orden?.mesaNumero }}</h1>

      <div class="grid grid-cols-2 gap-6">
        <!-- Resumen de cuenta -->
        <div class="space-y-4">
          <h2 class="text-lg font-semibold">RESUMEN DE CUENTA</h2>
          <div class="bg-white rounded-lg p-4 space-y-2">
            <div
              v-for="item in orden?.items"
              :key="item.id"
              class="flex justify-between border-b pb-2"
            >
              <div>
                <div class="font-medium">{{ item.cantidad }}x {{ item.platilloNombre }}</div>
                <div v-if="item.modificadores.length" class="text-sm text-gray-600">
                  {{ item.modificadores.join(', ') }}
                </div>
              </div>
              <div class="font-semibold">{{ formatCurrency(item.precioUnitario * item.cantidad) }}</div>
            </div>
          </div>
          <div class="flex justify-between text-lg font-bold border-t pt-2">
            <span>Total:</span>
            <span>{{ formatCurrency(orden?.total || 0) }}</span>
          </div>
        </div>

        <!-- Panel de cobro -->
        <div class="space-y-4">
          <h2 class="text-lg font-semibold">COBRO</h2>
          <div class="bg-white rounded-lg p-4 space-y-4">
            <div>
              <div class="flex justify-between mb-2">
                <span>Subtotal:</span>
                <span>{{ formatCurrency(orden?.subtotal || 0) }}</span>
              </div>
              <div class="flex justify-between mb-2">
                <span>Descuento:</span>
                <span class="text-red-600">-{{ formatCurrency(orden?.descuento || 0) }}</span>
              </div>
              <div class="flex justify-between mb-2">
                <span>IVA (16%):</span>
                <span>{{ formatCurrency(orden?.iva || 0) }}</span>
              </div>
              <div class="flex justify-between text-xl font-bold border-t pt-2 mb-4">
                <span>TOTAL:</span>
                <span>{{ formatCurrency(orden?.total || 0) }}</span>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium mb-2">Método de pago:</label>
              <div class="grid grid-cols-2 gap-2">
                <AppButton
                  v-for="metodo in metodosPago"
                  :key="metodo"
                  :variant="metodoPago === metodo ? 'primary' : 'outline'"
                  @click="metodoPago = metodo"
                >
                  {{ metodo }}
                </AppButton>
              </div>
            </div>

            <div v-if="metodoPago === 'Efectivo'">
              <AppInput
                v-model.number="efectivoRecibido"
                label="Efectivo recibido"
                type="number"
                :min="orden?.total || 0"
              />
              <div class="mt-2 text-lg font-semibold">
                Cambio: {{ formatCurrency(Math.max(0, (efectivoRecibido || 0) - (orden?.total || 0))) }}
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium mb-2">Propina:</label>
              <div class="flex gap-2">
                <AppButton
                  v-for="porcentaje in [10, 15, 20]"
                  :key="porcentaje"
                  :variant="propinaPorcentaje === porcentaje ? 'primary' : 'outline'"
                  @click="propinaPorcentaje = porcentaje"
                >
                  {{ porcentaje }}%
                </AppButton>
              </div>
              <div class="mt-2">Propina: {{ formatCurrency(propinaCalculada) }}</div>
            </div>

            <AppButton class="w-full" size="lg" @click="handleCobrar">
              ✅ COBRAR {{ formatCurrency(totalConPropina) }}
            </AppButton>
          </div>
        </div>
      </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { useOrdenesStore } from '@/stores/ordenes.store'
import { useMesasStore } from '@/stores/mesas.store'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import { formatCurrency } from '@/utils/formatters'

const route = useRoute()
const router = useRouter()
const toast = useToast()

const ordenesStore = useOrdenesStore()
const mesasStore = useMesasStore()

const ordenId = computed(() => route.params.id as string)
const orden = computed(() => ordenesStore.getOrdenById(ordenId.value))

const metodoPago = ref('Efectivo')
const efectivoRecibido = ref<number>(0)
const propinaPorcentaje = ref<number>(15)

const metodosPago = ['Efectivo', 'Tarjeta', 'Transferencia', 'Puntos', 'Fiado']

const propinaCalculada = computed(() => {
  if (!orden.value) return 0
  return (orden.value.total * propinaPorcentaje.value) / 100
})

const totalConPropina = computed(() => {
  if (!orden.value) return 0
  return orden.value.total + propinaCalculada.value
})

function handleCobrar() {
  if (!orden.value) return

  if (metodoPago.value === 'Efectivo' && efectivoRecibido.value < orden.value.total) {
    toast.error('El monto recibido es insuficiente')
    return
  }

  ordenesStore.actualizarOrden(orden.value.id, {
    metodoPago: metodoPago.value as any,
    propina: propinaCalculada.value,
    status: 'cobrada' as any,
    cobradaEn: new Date().toISOString(),
  })

  if (orden.value.mesaId) {
    mesasStore.cerrarMesa(orden.value.mesaId)
  }

  toast.success('Cobro realizado exitosamente')
  router.push('/mesas')
}

onMounted(() => {
  ordenesStore.cargarOrdenes()
  if (orden.value) {
    efectivoRecibido.value = orden.value.total
  }
})
</script>

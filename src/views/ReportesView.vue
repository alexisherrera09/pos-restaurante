<template>

    <div class="p-6">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold">📊 Reportes</h1>
        <div class="flex gap-2">
          <AppSelect v-model="periodo" :options="periodosOptions" />
          <AppSelect v-model="sucursalFiltro" :options="sucursalesOptions" />
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <AppCard title="💰 Total Ventas">
          <div class="text-3xl font-bold text-primary-600">{{ formatCurrency(totalVentas) }}</div>
        </AppCard>
        <AppCard title="🎫 Tickets">
          <div class="text-3xl font-bold text-primary-600">{{ totalTickets }}</div>
        </AppCard>
        <AppCard title="📊 Ticket Promedio">
          <div class="text-3xl font-bold text-primary-600">
            {{ formatCurrency(totalVentas / (totalTickets || 1)) }}
          </div>
        </AppCard>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <AppCard title="💵 Efectivo">
          <div class="text-2xl font-bold text-green-600">{{ formatCurrency(ventasEfectivo) }}</div>
        </AppCard>
        <AppCard title="💳 Tarjeta">
          <div class="text-2xl font-bold text-blue-600">{{ formatCurrency(ventasTarjeta) }}</div>
        </AppCard>
        <AppCard title="💸 Propinas">
          <div class="text-2xl font-bold text-yellow-600">{{ formatCurrency(totalPropinas) }}</div>
        </AppCard>
      </div>

      <AppCard title="🏆 Top Platillos">
        <div class="space-y-2">
          <div
            v-for="(platillo, index) in topPlatillos"
            :key="index"
            class="flex justify-between items-center p-2 bg-gray-50 rounded"
          >
            <span>{{ index + 1 }}. {{ platillo.nombre }}</span>
            <span class="font-semibold">{{ formatCurrency(platillo.total) }}</span>
          </div>
        </div>
      </AppCard>
    </div>

</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useOrdenesStore } from '@/stores/ordenes.store'
import { useMenuStore } from '@/stores/menu.store'
import AppCard from '@/components/ui/AppCard.vue'
import AppSelect from '@/components/ui/AppSelect.vue'
import { formatCurrency } from '@/utils/formatters'
import { OrdenStatus, MetodoPago } from '@/types'

const ordenesStore = useOrdenesStore()
const menuStore = useMenuStore()

const periodo = ref('hoy')
const sucursalFiltro = ref('')

const periodosOptions = [
  { value: 'hoy', label: 'Hoy' },
  { value: 'semana', label: 'Esta semana' },
  { value: 'mes', label: 'Este mes' },
]

const sucursalesOptions = [
  { value: '', label: 'Todas' },
  { value: 's1', label: 'Centro' },
  { value: 's2', label: 'Norte' },
]

const ordenesCobradas = computed(() => {
  const hoy = new Date().toISOString().split('T')[0]
  return ordenesStore.ordenes.filter((o) => {
    if (o.status !== OrdenStatus.COBRADA || !o.cobradaEn) return false
    let cobradaEnStr: string
    if (typeof o.cobradaEn === 'string') {
      cobradaEnStr = o.cobradaEn
    } else {
      const date = new Date(o.cobradaEn)
      const isoString = date.toISOString()
      cobradaEnStr = isoString.split('T')[0] || ''
    }
    if (!cobradaEnStr || cobradaEnStr.length === 0) return false
    return cobradaEnStr.startsWith(hoy)
  })
})

const totalVentas = computed(() =>
  ordenesCobradas.value.reduce((sum, o) => sum + o.total, 0)
)

const totalTickets = computed(() => ordenesCobradas.value.length)

const ventasEfectivo = computed(() =>
  ordenesCobradas.value
    .filter((o) => o.metodoPago === MetodoPago.EFECTIVO)
    .reduce((sum, o) => sum + o.total, 0)
)

const ventasTarjeta = computed(() =>
  ordenesCobradas.value
    .filter((o) => o.metodoPago === MetodoPago.TARJETA)
    .reduce((sum, o) => sum + o.total, 0)
)

const totalPropinas = computed(() =>
  ordenesCobradas.value.reduce((sum, o) => sum + o.propina, 0)
)

const topPlatillos = computed(() => {
  const platillosMap: Record<string, { nombre: string; total: number }> = {}

  ordenesCobradas.value.forEach((orden) => {
    orden.items.forEach((item) => {
      const platilloId = item.platilloId
      if (!platillosMap[platilloId]) {
        platillosMap[platilloId] = {
          nombre: item.platilloNombre,
          total: 0,
        }
      }
      const platillo = platillosMap[platilloId]
      if (platillo) {
        platillo.total += item.precioUnitario * item.cantidad
      }
    })
  })

  return Object.values(platillosMap)
    .sort((a, b) => b.total - a.total)
    .slice(0, 5)
})

onMounted(() => {
  ordenesStore.cargarOrdenes()
  menuStore.cargarMenu()
})
</script>


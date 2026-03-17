<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold text-gray-900">Cobro / POS</h1>
      <div class="text-sm text-gray-600">
        Selecciona una mesa con cuenta pedida para cobrar
      </div>
    </div>

    <div v-if="mesasConCuenta.length === 0" class="text-center py-12 text-gray-500">
      <p class="text-lg mb-2">No hay mesas con cuenta pedida</p>
      <p class="text-sm">Las mesas aparecerán aquí cuando soliciten la cuenta</p>
    </div>

    <div v-else class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      <div
        v-for="mesa in mesasConCuenta"
        :key="mesa.id"
        class="bg-yellow-50 border-2 border-yellow-500 rounded-lg p-4 cursor-pointer hover:bg-yellow-100 transition-colors"
        @click="handleMesaClick(mesa)"
      >
        <div class="text-center">
          <div class="text-2xl font-bold mb-2">Mesa {{ mesa.numero }}</div>
          <div class="text-sm text-gray-600 mb-2">{{ mesa.zona }}</div>
          <div class="text-lg font-semibold text-primary-600">
            {{ formatCurrency(getTotalMesa(mesa.id) || 0) }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import type { Mesa } from '@/types'
import { MesaStatus } from '@/types'
import { useMesasStore } from '@/stores/mesas.store'
import { useOrdenesStore } from '@/stores/ordenes.store'
import { formatCurrency } from '@/utils/formatters'

const router = useRouter()
const mesasStore = useMesasStore()
const ordenesStore = useOrdenesStore()

const mesas = computed(() => mesasStore.getMesas())

const mesasConCuenta = computed(() => {
  return mesas.value.filter((m) => m.status === MesaStatus.CUENTA_PEDIDA && m.activa)
})

function getTotalMesa(mesaId: string): number | undefined {
  const orden = ordenesStore.getOrdenActivaPorMesa(mesaId)
  return orden?.total
}

function handleMesaClick(mesa: Mesa) {
  const orden = ordenesStore.getOrdenActivaPorMesa(mesa.id)
  if (orden) {
    router.push(`/cobro/${orden.id}`)
  }
}

onMounted(() => {
  mesasStore.cargarMesas()
  ordenesStore.cargarOrdenes()
})
</script>

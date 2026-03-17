<template>
  <button
    :class="[
      'p-4 rounded-lg border-2 transition-all min-h-[100px] w-full',
      statusClasses,
      'hover:scale-105 active:scale-95',
    ]"
    @click="$emit('click')"
  >
    <div class="flex flex-col items-center justify-center">
      <div class="text-2xl font-bold mb-1">Mesa {{ mesa.numero }}</div>
      <div class="text-sm mb-2">{{ statusText }}</div>
      <div v-if="total" class="text-lg font-semibold">{{ formatCurrency(total) }}</div>
      <div v-if="personas" class="text-xs text-gray-600">{{ personas }} personas</div>
    </div>
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Mesa } from '@/types'
import { MesaStatus } from '@/types'
import { formatCurrency } from '@/utils/formatters'

interface Props {
  mesa: Mesa
  total?: number
  personas?: number
}

const props = defineProps<Props>()

defineEmits<{
  click: []
}>()

const statusText = computed(() => {
  switch (props.mesa.status) {
    case MesaStatus.DISPONIBLE:
      return 'Disponible'
    case MesaStatus.OCUPADA:
      return 'Ocupada'
    case MesaStatus.CUENTA_PEDIDA:
      return 'Cuenta'
    case MesaStatus.POR_LIMPIAR:
      return 'Por Limpiar'
    case MesaStatus.RESERVADA:
      return 'Reservada'
    default:
      return ''
  }
})

const statusClasses = computed(() => {
  switch (props.mesa.status) {
    case MesaStatus.DISPONIBLE:
      return 'bg-green-100 border-green-500 text-green-800'
    case MesaStatus.OCUPADA:
      return 'bg-red-100 border-red-500 text-red-800'
    case MesaStatus.CUENTA_PEDIDA:
      return 'bg-yellow-100 border-yellow-500 text-yellow-800'
    case MesaStatus.POR_LIMPIAR:
      return 'bg-purple-100 border-purple-500 text-purple-800'
    case MesaStatus.RESERVADA:
      return 'bg-blue-100 border-blue-500 text-blue-800'
    default:
      return 'bg-gray-100 border-gray-300 text-gray-800'
  }
})
</script>

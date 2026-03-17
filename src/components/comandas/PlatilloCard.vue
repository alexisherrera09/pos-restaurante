<template>
  <button
    :class="[
      'p-4 rounded-lg border-2 border-gray-200 hover:border-primary-500 transition-all min-h-[100px] min-w-[100px]',
      !platillo.disponible ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:scale-105',
    ]"
    :disabled="!platillo.disponible"
    @click.stop="$emit('click')"
  >
    <div class="text-center">
      <div class="font-semibold text-sm mb-1">{{ platillo.nombre }}</div>
      <div class="text-primary-600 font-bold">{{ formatCurrency(platillo.precio) }}</div>
      <div v-if="!platillo.disponible" class="text-xs text-red-600 mt-1">Agotado</div>
    </div>
  </button>
</template>

<script setup lang="ts">
import type { Platillo } from '@/types'
import { formatCurrency } from '@/utils/formatters'

interface Props {
  platillo: Platillo
}

defineProps<Props>()

defineEmits<{
  click: []
}>()
</script>

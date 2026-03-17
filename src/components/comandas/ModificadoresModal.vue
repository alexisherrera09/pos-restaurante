<template>
  <AppModal :show="show" :title="`${platillo?.nombre} · ${formatCurrency(platillo?.precio || 0)} c/u`" @close="$emit('close')">
    <div class="space-y-4">
      <div class="flex items-center gap-4">
        <span class="font-medium">Cantidad:</span>
        <div class="flex items-center gap-2">
          <button
            class="w-10 h-10 rounded-lg border border-gray-300 hover:bg-gray-100"
            @click="cantidad > 1 && cantidad--"
          >
            -
          </button>
          <span class="w-12 text-center font-semibold">{{ cantidad }}</span>
          <button
            class="w-10 h-10 rounded-lg border border-gray-300 hover:bg-gray-100"
            @click="cantidad < 99 && cantidad++"
          >
            +
          </button>
        </div>
      </div>

      <div v-if="modificadores.length > 0">
        <p class="font-medium mb-2">Modificadores:</p>
        <div class="space-y-2">
          <label
            v-for="mod in modificadores"
            :key="mod.id"
            class="flex items-center gap-2 cursor-pointer"
          >
            <input
              v-model="modificadoresSeleccionados"
              type="checkbox"
              :value="mod.nombre"
              class="w-4 h-4 text-primary-500"
            />
            <span>{{ mod.nombre }}</span>
            <span v-if="mod.precioExtra > 0" class="text-sm text-gray-600">
              (+{{ formatCurrency(mod.precioExtra) }})
            </span>
          </label>
        </div>
      </div>

      <AppInput
        v-model="notaEspecial"
        label="Nota especial"
        type="text"
        placeholder="Ej: sin hielo, bien cocido..."
      />

      <div class="flex justify-end gap-2">
        <AppButton variant="outline" @click="$emit('close')">Cancelar</AppButton>
        <AppButton @click.stop="handleAgregar" :disabled="agregando">✅ Agregar</AppButton>
      </div>
    </div>
  </AppModal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Modificador, Platillo } from '@/types'
import AppModal from '@/components/ui/AppModal.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { formatCurrency } from '@/utils/formatters'

interface Props {
  show: boolean
  platillo: Platillo | null
  modificadores: Modificador[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  close: []
  agregar: [cantidad: number, modificadores: string[], notaEspecial?: string]
}>()

const cantidad = ref(1)
const modificadoresSeleccionados = ref<string[]>([])
const notaEspecial = ref('')
const agregando = ref(false)

watch(
  () => props.show,
  (newVal) => {
    if (newVal) {
      cantidad.value = 1
      modificadoresSeleccionados.value = []
      notaEspecial.value = ''
      agregando.value = false
    }
  }
)

function handleAgregar() {
  if (cantidad.value < 1 || cantidad.value > 99 || agregando.value) return

  agregando.value = true
  emit('agregar', cantidad.value, modificadoresSeleccionados.value, notaEspecial.value || undefined)
  emit('close')
  
  setTimeout(() => {
    agregando.value = false
  }, 300)
}
</script>

<template>
  <AppModal :show="show" :title="`Mesa ${mesa.numero} - ${statusText}`" @close="$emit('close')">
    <div v-if="mesa.status === 'por_limpiar'" class="space-y-4">
      <p class="text-gray-700">¿Marcar como lista?</p>
      <div class="flex justify-end gap-2">
        <AppButton variant="outline" @click="$emit('close')">Cancelar</AppButton>
        <AppButton @click="$emit('marcar-lista')">✅ Marcar Lista</AppButton>
      </div>
    </div>

    <div v-else-if="mesa.status === 'disponible'" class="space-y-4">
      <AppInput
        v-model.number="personas"
        label="Número de personas"
        type="number"
        :min="1"
        :max="20"
        required
        :error="error"
      />
      <p class="text-sm text-gray-600">Mesero: {{ meseroNombre }}</p>
      <AppInput
        v-model="nota"
        label="Nota (opcional)"
        type="text"
        placeholder="Notas especiales..."
      />
      <div class="flex justify-end gap-2">
        <AppButton variant="outline" @click="$emit('close')">Cancelar</AppButton>
        <AppButton @click="handleAbrir">🍽️ Abrir Mesa</AppButton>
      </div>
    </div>
  </AppModal>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Mesa } from '@/types'
import { MesaStatus } from '@/types'
import AppModal from '@/components/ui/AppModal.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppButton from '@/components/ui/AppButton.vue'

interface Props {
  show: boolean
  mesa: Mesa
  meseroNombre: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  close: []
  'marcar-lista': []
  abrir: [personas: number, nota?: string]
}>()

const personas = ref(2)
const nota = ref('')
const error = ref('')

const statusText = computed(() => {
  switch (props.mesa.status) {
    case MesaStatus.DISPONIBLE:
      return 'Disponible'
    case MesaStatus.POR_LIMPIAR:
      return 'Por Limpiar'
    default:
      return ''
  }
})

function handleAbrir() {
  if (!personas.value || personas.value < 1 || personas.value > 20) {
    error.value = 'Ingresa un número válido de personas (1-20)'
    return
  }
  error.value = ''
  emit('abrir', personas.value, nota.value || undefined)
}
</script>

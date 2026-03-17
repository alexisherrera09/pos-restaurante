<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="show"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
        @click.self="$emit('close')"
      >
        <div
          :class="[
            'bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto',
            sizeClasses,
          ]"
        >
          <div class="flex items-center justify-between p-4 border-b">
            <h3 class="text-lg font-semibold text-gray-900">{{ title }}</h3>
            <button
              class="text-gray-400 hover:text-gray-600"
              @click="$emit('close')"
            >
              <X class="w-5 h-5" />
            </button>
          </div>
          <div class="p-4">
            <slot />
          </div>
          <div v-if="showFooter" class="flex justify-end gap-2 p-4 border-t">
            <slot name="footer">
              <AppButton variant="outline" @click="$emit('close')">Cancelar</AppButton>
              <AppButton @click="$emit('confirm')">Confirmar</AppButton>
            </slot>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { X } from 'lucide-vue-next'
import AppButton from './AppButton.vue'

interface Props {
  show: boolean
  title: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  showFooter?: boolean
}

withDefaults(defineProps<Props>(), {
  size: 'md',
  showFooter: true,
})

defineEmits<{
  close: []
  confirm: []
}>()

const sizeClasses = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-2xl',
}
</script>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>

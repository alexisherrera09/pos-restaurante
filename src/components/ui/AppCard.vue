<template>
  <div :class="['bg-white rounded-lg shadow p-4', paddingClass]">
    <h3 v-if="title" class="text-lg font-semibold text-gray-900 mb-3">{{ title }}</h3>
    <slot />
  </div>
</template>

<script setup lang="ts">
interface Props {
  title?: string
  padding?: 'sm' | 'md' | 'lg'
}

withDefaults(defineProps<Props>(), {
  padding: 'md',
})

const paddingClass = {
  sm: 'p-2',
  md: 'p-4',
  lg: 'p-6',
}
</script>

<script setup lang="ts">
defineProps<{ title: string; description?: string }>()
</script>

<template>
  <div class="rounded-2xl border border-slate-200 bg-white p-5">
    <div class="text-xl font-semibold text-slate-900">{{ title }}</div>
    <div v-if="description" class="mt-2 text-sm text-slate-600">
      {{ description }}
    </div>
    <div v-else class="mt-2 text-sm text-slate-600">
      Módulo en construcción según la especificación.
    </div>
  </div>
</template>


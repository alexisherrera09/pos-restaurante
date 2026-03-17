<script setup lang="ts">
import { RouterLink } from 'vue-router'

defineProps<{
  to: string
  label: string
  icon?: string
}>()
</script>

<template>
  <RouterLink
    :to="to"
    class="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-slate-200 hover:bg-slate-800 hover:text-white"
    active-class="bg-slate-800 text-white"
  >
    <span class="w-6 text-center">{{ icon }}</span>
    <span class="truncate">{{ label }}</span>
  </RouterLink>
</template>


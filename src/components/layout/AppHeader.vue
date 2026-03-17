<script setup lang="ts">
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth.store'
import VersionInfo from '@/components/VersionInfo.vue'

const auth = useAuthStore()

const title = computed(() => auth.sesion?.sucursalNombre ?? 'POS')
</script>

<template>
  <header class="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4">
    <div class="flex min-w-0 items-center gap-3">
      <div class="h-9 w-9 rounded-lg bg-primary-500 text-white grid place-items-center font-bold">
        🍽️
      </div>
      <div class="min-w-0">
        <div class="truncate text-sm font-semibold text-slate-800">POS Restaurante</div>
        <div class="truncate text-xs text-slate-500">Sucursal: {{ title }}</div>
      </div>
    </div>

    <div class="flex items-center gap-3 flex-wrap">
      <div class="hidden text-right sm:block">
        <div class="text-sm font-medium text-slate-800">{{ auth.sesion?.nombre }}</div>
        <div class="text-xs text-slate-500">{{ auth.sesion?.rol }}</div>
      </div>

      <div class="ml-auto">
        <VersionInfo />
      </div>

      <button
        class="h-10 rounded-lg bg-slate-900 px-3 text-sm font-medium text-white hover:bg-slate-800 active:bg-slate-950"
        type="button"
        @click="auth.logout()"
      >
        Salir
      </button>
    </div>
  </header>
</template>


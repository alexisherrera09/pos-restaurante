<script setup lang="ts">
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth.store'

const auth = useAuthStore()
const usuario = computed(() => auth.sesion?.nombre ?? 'Usuario')
</script>

<template>
  <div class="space-y-4">
    <div class="rounded-2xl border border-slate-200 bg-white p-5">
      <div class="text-sm text-slate-500">Bienvenido/a</div>
      <div class="text-xl font-semibold text-slate-900">{{ usuario }}</div>
      <div class="mt-2 text-sm text-slate-600">
        Esta pantalla es el placeholder del dashboard. Las métricas/reportes se integran en la fase de Reportes.
      </div>
    </div>

    <div class="grid gap-4 md:grid-cols-3">
      <div class="rounded-2xl border border-slate-200 bg-white p-4">
        <div class="text-xs text-slate-500">Ventas hoy</div>
        <div class="mt-1 text-lg font-semibold">$0.00</div>
      </div>
      <div class="rounded-2xl border border-slate-200 bg-white p-4">
        <div class="text-xs text-slate-500">Tickets</div>
        <div class="mt-1 text-lg font-semibold">0</div>
      </div>
      <div class="rounded-2xl border border-slate-200 bg-white p-4">
        <div class="text-xs text-slate-500">Propinas</div>
        <div class="mt-1 text-lg font-semibold">$0.00</div>
      </div>
    </div>
  </div>
</template>


<script setup lang="ts">
import { computed } from 'vue'
import AppNavItem from './AppNavItem.vue'
import { useAuthStore } from '@/stores/auth.store'
import { canAccess, type AppModule } from '@/utils/permissions'

const auth = useAuthStore()

type NavItem = { to: string; label: string; icon: string; module: AppModule }

const nav = computed<NavItem[]>(() => {
  const role = auth.sesion?.rol
  if (!role) return []

  const all: NavItem[] = [
    { to: '/dashboard', label: 'Dashboard', icon: '📊', module: 'reportes' },
    { to: '/mesas', label: 'Mapa de Mesas', icon: '🪑', module: 'mesas' },
    { to: '/kds', label: 'Cocina (KDS)', icon: '🍳', module: 'kds' },
    { to: '/cobro', label: 'Cobro / POS', icon: '💳', module: 'comandas' },
    { to: '/delivery', label: 'Delivery', icon: '📦', module: 'delivery' },
    { to: '/clientes', label: 'Clientes', icon: '👤', module: 'clientes' },
    { to: '/inventario', label: 'Inventario', icon: '📦', module: 'inventario' },
    { to: '/recetas', label: 'Recetas', icon: '📋', module: 'recetas' },
    { to: '/reservaciones', label: 'Reservaciones', icon: '📅', module: 'reservaciones' },
    { to: '/compras', label: 'Compras', icon: '🛒', module: 'compras' },
    { to: '/rrhh', label: 'RRHH / Personal', icon: '👥', module: 'rrhh' },
    { to: '/configuracion', label: 'Configuración', icon: '⚙️', module: 'configuracion' },
  ]

  return all.filter((i) => canAccess(role, i.module))
})
</script>

<template>
  <aside class="hidden w-64 flex-col bg-slate-900 p-3 md:flex">
    <div class="px-2 py-3 text-sm font-semibold text-slate-100">
      Menú
    </div>

    <nav class="flex flex-1 flex-col gap-1 overflow-auto">
      <AppNavItem v-for="item in nav" :key="item.to" :to="item.to" :label="item.label" :icon="item.icon" />
    </nav>

    <div class="mt-3 rounded-lg bg-slate-800/60 p-3 text-xs text-slate-200">
      <div class="font-semibold">POS Restaurante</div>
      <div class="text-slate-300">Sin backend · LocalStorage</div>
    </div>
  </aside>
</template>


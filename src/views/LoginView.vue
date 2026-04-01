<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '@/stores/auth.store'
import { UserRole } from '@/types'
import VersionInfo from '@/components/VersionInfo.vue'

const auth = useAuthStore()
const router = useRouter()
const toast = useToast()

const usuario = ref('')
const password = ref('')
const sucursalId = ref('')

const sucursales = computed(() => {
  const all = auth.getSucursales()
  // eslint-disable-next-line no-console
  if (all.length === 0) console.warn('⚠️ No hay sucursales en LocalStorage')
  return all.filter((s) => s.activa)
})

// UX: si hay 1 sola, seleccionarla
if (!sucursalId.value && sucursales.value.length === 1 && sucursales.value[0]) {
  sucursalId.value = sucursales.value[0].id
}

function redirectByRole(role: UserRole): void {
  if (role === UserRole.MESERO) router.replace({ name: 'mesas' })
  else if (role === UserRole.CAJERO) router.replace({ name: 'cobro' })
  else if (role === UserRole.COCINERO) router.replace({ name: 'kds' })
  else if (role === UserRole.REPARTIDOR) router.replace({ name: 'delivery' })
  else router.replace({ name: 'dashboard' })
}

function onSubmit(): void {
  const res = auth.login({ usuario: usuario.value, password: password.value, sucursalId: sucursalId.value })
  if (!res.ok) {
    toast.error(res.message)
    return
  }
  toast.success('Bienvenido/a')
  if (auth.sesion?.rol) redirectByRole(auth.sesion.rol)
}
</script>

<template>
  <div class="min-h-screen bg-slate-50">
    <div class="mx-auto flex min-h-screen max-w-md items-center px-4">
      <div class="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div class="mb-6 text-center">
          <div class="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-primary-500 text-xl text-white">
            🍽️
          </div>
          <div class="text-xl font-semibold text-slate-900">POS Restaurante</div>
          <div class="text-sm text-slate-500">Sistema de Gestión</div>
        </div>

        <form class="space-y-4" @submit.prevent="onSubmit">
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Usuario</label>
            <input
              v-model="usuario"
              class="w-full rounded-lg border-slate-300"
              autocomplete="username"
              placeholder="Ej: cajero1"
              type="text"
            />
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Contraseña</label>
            <input
              v-model="password"
              class="w-full rounded-lg border-slate-300"
              autocomplete="current-password"
              placeholder="••••"
              type="password"
            />
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Sucursal</label>
            <select v-model="sucursalId" class="w-full rounded-lg border-slate-300">
              <option value="" disabled>Selecciona una sucursal</option>
              <option v-for="s in sucursales" :key="s.id" :value="s.id">
                {{ s.nombre }}
              </option>
            </select>
          </div>

          <button
            class="mt-2 h-11 w-full rounded-lg bg-primary-600 text-sm font-semibold text-white hover:bg-primary-700 active:bg-primary-700"
            type="submit"
          >
            Iniciar sesión
          </button>
        </form>

        <div class="mt-6 p-4 bg-primary-50 rounded-lg text-sm text-primary-900 border border-orange-100">
          <p class="font-semibold mb-2">Credenciales de prueba:</p>
          <ul class="space-y-1 text-xs leading-relaxed text-primary-800">
            <li>Admin: admin / admin123</li>
            <li>Gerente Centro: gerente1 / gerente123</li>
            <li>Gerente Norte: gerente2 / gerente123</li>
            <li>Cajero Centro: cajero1 / cajero123</li>
            <li>Cajero Norte: cajero2 / cajero123</li>
            <li>Mesero: mesero1 / mesero123</li>
            <li>Cocina: cocina1 / cocina123</li>
            <li>Delivery: delivery1 / delivery123</li>
          </ul>
          <p class="mt-2 text-xs text-primary-700/90">Selecciona la sucursal <strong>Centro</strong> o <strong>Norte</strong> según el usuario.</p>
        </div>

        <div class="mt-4 flex justify-center">
          <VersionInfo />
        </div>
        <div class="mt-2 text-center text-xs text-slate-500">
          © 2025 Mi Restaurante
        </div>
      </div>
    </div>
  </div>
</template>


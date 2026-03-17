<template>

    <div class="p-6">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold">👥 Personal</h1>
        <AppButton @click="showNuevoEmpleado = true">+ Nuevo Empleado</AppButton>
      </div>

      <div class="bg-white rounded-lg overflow-hidden">
        <table class="w-full">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 text-left text-sm font-semibold">Nombre</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Rol</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Sucursal</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Estado</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="empleado in empleadosActivos" :key="empleado.id" class="hover:bg-gray-50">
              <td class="px-4 py-3">{{ empleado.nombre }}</td>
              <td class="px-4 py-3">{{ getRolText(empleado.rol) }}</td>
              <td class="px-4 py-3">{{ empleado.sucursalId }}</td>
              <td class="px-4 py-3">
                <AppBadge :variant="empleado.activo ? 'success' : 'danger'">
                  {{ empleado.activo ? 'Activo' : 'Inactivo' }}
                </AppBadge>
              </td>
              <td class="px-4 py-3">
                <div class="flex gap-2">
                  <AppButton size="sm" variant="outline">✏️</AppButton>
                  <AppButton
                    size="sm"
                    variant="danger"
                    @click="desactivarEmpleado(empleado.id)"
                  >
                    Desactivar
                  </AppButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <AppModal :show="showNuevoEmpleado" title="Nuevo Empleado" @close="showNuevoEmpleado = false">
      <div class="space-y-4">
        <AppInput v-model="nuevoEmpleado.nombre" label="Nombre completo" required />
        <AppInput v-model="nuevoEmpleado.telefono" label="Teléfono" required />
        <AppInput v-model="nuevoEmpleado.correo" label="Correo" type="email" />
        <AppSelect
          v-model="nuevoEmpleado.rol"
          :options="rolesOptions"
          label="Rol"
          required
        />
        <AppButton class="w-full" @click="handleCrearEmpleado">Guardar Empleado</AppButton>
      </div>
    </AppModal>

</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { UserRole } from '@/types'
import { useRRHHStore } from '@/stores/rrhh.store'
import { useAuthStore } from '@/stores/auth.store'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppSelect from '@/components/ui/AppSelect.vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppBadge from '@/components/ui/AppBadge.vue'

const toast = useToast()
const rrhhStore = useRRHHStore()
const authStore = useAuthStore()

const showNuevoEmpleado = ref(false)
const nuevoEmpleado = ref({
  nombre: '',
  telefono: '',
  correo: '',
  rol: UserRole.MESERO,
})

const empleadosActivos = computed(() => rrhhStore.empleadosActivos)

const rolesOptions = [
  { value: UserRole.ADMIN, label: 'Administrador' },
  { value: UserRole.GERENTE, label: 'Gerente' },
  { value: UserRole.CAJERO, label: 'Cajero' },
  { value: UserRole.MESERO, label: 'Mesero' },
  { value: UserRole.COCINERO, label: 'Cocinero' },
  { value: UserRole.REPARTIDOR, label: 'Repartidor' },
]

function getRolText(rol: UserRole): string {
  const map: Record<UserRole, string> = {
    admin: 'Administrador',
    gerente: 'Gerente',
    cajero: 'Cajero',
    mesero: 'Mesero',
    cocinero: 'Cocinero',
    repartidor: 'Repartidor',
  }
  return map[rol] || rol
}

function handleCrearEmpleado() {
  if (!authStore.sesion) return
  // TODO: Crear usuario primero, luego empleado
  toast.info('Funcionalidad en desarrollo - requiere crear usuario primero')
}

function desactivarEmpleado(id: string) {
  rrhhStore.desactivarEmpleado(id)
  toast.success('Empleado desactivado')
}

onMounted(() => {
  rrhhStore.cargarEmpleados()
})
</script>


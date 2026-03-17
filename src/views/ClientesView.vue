<template>

    <div class="p-6">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold">👤 Clientes</h1>
        <AppButton @click="showNuevoCliente = true">+ Nuevo Cliente</AppButton>
      </div>

      <div class="mb-4">
        <AppInput
          v-model="busqueda"
          placeholder="🔍 Buscar por nombre, teléfono o RFC..."
          type="text"
        />
      </div>

      <div class="bg-white rounded-lg overflow-hidden">
        <table class="w-full">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 text-left text-sm font-semibold">Nombre</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Teléfono</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Puntos</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Saldo Fiado</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Últ. Visita</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="cliente in clientesFiltrados" :key="cliente.id" class="hover:bg-gray-50">
              <td class="px-4 py-3">{{ cliente.nombre }}</td>
              <td class="px-4 py-3">{{ cliente.telefono }}</td>
              <td class="px-4 py-3">{{ cliente.puntos }} pts</td>
              <td class="px-4 py-3">
                <span v-if="cliente.saldoCredito > 0" class="text-red-600 font-semibold">
                  -{{ formatCurrency(cliente.saldoCredito) }}
                </span>
                <span v-else class="text-gray-400">$0</span>
              </td>
              <td class="px-4 py-3">{{ cliente.ultimaVisita ? formatDate(cliente.ultimaVisita) : 'Nunca' }}</td>
              <td class="px-4 py-3">
                <AppButton size="sm" variant="outline" @click="verDetalle(cliente.id)">
                  Ver
                </AppButton>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <AppModal :show="showNuevoCliente" title="Nuevo Cliente" @close="showNuevoCliente = false">
      <div class="space-y-4">
        <AppInput v-model="nuevoCliente.nombre" label="Nombre" required />
        <AppInput v-model="nuevoCliente.telefono" label="Teléfono" required />
        <AppInput v-model="nuevoCliente.correo" label="Correo" type="email" />
        <AppInput v-model="nuevoCliente.rfc" label="RFC (opcional)" />
        <AppInput v-model="nuevoCliente.direccion" label="Dirección" />
        <div class="flex items-center gap-2">
          <input v-model="nuevoCliente.creditoHabilitado" type="checkbox" />
          <label>Permitir fiado</label>
        </div>
        <AppInput
          v-if="nuevoCliente.creditoHabilitado"
          v-model.number="nuevoCliente.limiteCredito"
          label="Límite de crédito"
          type="number"
        />
        <AppButton class="w-full" @click="handleCrearCliente">✅ Guardar Cliente</AppButton>
      </div>
    </AppModal>

</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { useClientesStore } from '@/stores/clientes.store'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppModal from '@/components/ui/AppModal.vue'
import { formatCurrency, formatDate } from '@/utils/formatters'

const router = useRouter()
const toast = useToast()
const clientesStore = useClientesStore()

const busqueda = ref('')
const showNuevoCliente = ref(false)
const nuevoCliente = ref({
  nombre: '',
  telefono: '',
  correo: '',
  rfc: '',
  direccion: '',
  creditoHabilitado: false,
  limiteCredito: 0,
})

const clientes = computed(() => clientesStore.clientes)

const clientesFiltrados = computed(() => {
  if (!busqueda.value.trim()) return clientes.value
  return clientesStore.buscarCliente(busqueda.value)
})

function handleCrearCliente() {
  clientesStore.crearCliente({
    nombre: nuevoCliente.value.nombre,
    telefono: nuevoCliente.value.telefono,
    correo: nuevoCliente.value.correo || undefined,
    rfc: nuevoCliente.value.rfc || undefined,
    direccion: nuevoCliente.value.direccion || undefined,
    creditoHabilitado: nuevoCliente.value.creditoHabilitado,
    limiteCredito: nuevoCliente.value.limiteCredito || 0,
  })

  toast.success('Cliente creado exitosamente')
  showNuevoCliente.value = false
  nuevoCliente.value = {
    nombre: '',
    telefono: '',
    correo: '',
    rfc: '',
    direccion: '',
    creditoHabilitado: false,
    limiteCredito: 0,
  }
}

function verDetalle(clienteId: string) {
  router.push(`/clientes/${clienteId}`)
}

onMounted(() => {
  clientesStore.cargarClientes()
})
</script>


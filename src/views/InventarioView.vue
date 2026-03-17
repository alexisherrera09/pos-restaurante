<template>

    <div class="p-6">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold">📦 Inventario</h1>
        <AppButton @click="showEntrada = true">+ Entrada</AppButton>
      </div>

      <div class="mb-4 flex gap-4">
        <AppInput
          v-model="busqueda"
          placeholder="🔍 Buscar ingrediente..."
          type="text"
        />
        <AppSelect
          v-model="filtroStock"
          :options="filtrosStock"
          placeholder="Filtro"
        />
      </div>

      <div class="bg-white rounded-lg overflow-hidden">
        <table class="w-full">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 text-left text-sm font-semibold">Ingrediente</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Stock</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Mínimo</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Unidad</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Últ. entrada</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr
              v-for="ingrediente in ingredientesFiltrados"
              :key="ingrediente.id"
              class="hover:bg-gray-50"
            >
              <td class="px-4 py-3">{{ ingrediente.nombre }}</td>
              <td class="px-4 py-3">
                <span
                  :class="ingrediente.stockActual <= ingrediente.stockMinimo ? 'text-red-600 font-semibold' : ''"
                >
                  {{ ingrediente.stockActual }}
                </span>
              </td>
              <td class="px-4 py-3">{{ ingrediente.stockMinimo }}</td>
              <td class="px-4 py-3">{{ ingrediente.unidad }}</td>
              <td class="px-4 py-3">{{ formatDate(ingrediente.ultimaActualizacion) }}</td>
              <td class="px-4 py-3">
                <AppButton size="sm" variant="outline" @click="editarIngrediente(ingrediente.id)">
                  Editar
                </AppButton>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <AppModal :show="showEntrada" title="Registrar Entrada de Inventario" @close="showEntrada = false">
      <div class="space-y-4">
        <AppSelect
          v-model="entrada.ingredienteId"
          :options="ingredientesOptions"
          label="Ingrediente"
          required
        />
        <AppInput
          v-model.number="entrada.cantidad"
          label="Cantidad"
          type="number"
          required
        />
        <AppButton class="w-full" @click="handleRegistrarEntrada">Registrar Entrada</AppButton>
      </div>
    </AppModal>

</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useInventarioStore } from '@/stores/inventario.store'
import { useAuthStore } from '@/stores/auth.store'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppSelect from '@/components/ui/AppSelect.vue'
import AppModal from '@/components/ui/AppModal.vue'
import { formatDate } from '@/utils/formatters'

const toast = useToast()
const inventarioStore = useInventarioStore()
const authStore = useAuthStore()

const busqueda = ref('')
const filtroStock = ref('')
const showEntrada = ref(false)
const entrada = ref({
  ingredienteId: '',
  cantidad: 0,
})

const ingredientes = computed(() => inventarioStore.ingredientes.filter((i) => i.activo))

const ingredientesFiltrados = computed(() => {
  let filtered = ingredientes.value

  if (busqueda.value) {
    const q = busqueda.value.toLowerCase()
    filtered = filtered.filter((i) => i.nombre.toLowerCase().includes(q))
  }

  if (filtroStock.value === 'bajo') {
    filtered = filtered.filter((i) => i.stockActual <= i.stockMinimo)
  }

  return filtered
})

const ingredientesOptions = computed(() =>
  ingredientes.value.map((i) => ({ value: i.id, label: i.nombre }))
)

const filtrosStock = [
  { value: '', label: 'Todos' },
  { value: 'bajo', label: '🔴 Bajo stock' },
]

function handleRegistrarEntrada() {
  if (!authStore.sesion || !entrada.value.ingredienteId || !entrada.value.cantidad) {
    toast.error('Completa todos los campos')
    return
  }

  inventarioStore.registrarEntrada(
    entrada.value.ingredienteId,
    entrada.value.cantidad,
    authStore.sesion.usuarioId
  )

  toast.success('Entrada registrada')
  showEntrada.value = false
  entrada.value = { ingredienteId: '', cantidad: 0 }
}

function editarIngrediente(id: string) {
  toast.info('Funcionalidad en desarrollo')
}

onMounted(() => {
  inventarioStore.cargarInventario()
})
</script>


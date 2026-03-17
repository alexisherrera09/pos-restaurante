<template>

    <div class="p-6">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold">📋 Recetas</h1>
        <AppButton @click="showNuevaReceta = true">+ Nueva Receta</AppButton>
      </div>

      <div class="mb-4">
        <AppSelect
          v-model="platilloSeleccionado"
          :options="platillosOptions"
          placeholder="Selecciona un platillo"
        />
      </div>

      <div v-if="recetaActual" class="bg-white rounded-lg p-6">
        <div class="mb-4">
          <h2 class="text-xl font-bold">{{ getPlatilloNombre(recetaActual.platilloId) }}</h2>
          <div class="text-sm text-gray-600">
            Precio de venta: {{ formatCurrency(getPlatilloPrecio(recetaActual.platilloId)) }}
          </div>
          <div class="text-sm text-gray-600">
            Costo calculado: {{ formatCurrency(recetaActual.costoTotal || 0) }}
          </div>
          <div class="text-sm font-semibold">
            Margen: {{ calcularMargen(recetaActual) }}%
          </div>
        </div>

        <table class="w-full">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-2 text-left text-sm font-semibold">Ingrediente</th>
              <th class="px-4 py-2 text-left text-sm font-semibold">Cantidad</th>
              <th class="px-4 py-2 text-left text-sm font-semibold">Unidad</th>
              <th class="px-4 py-2 text-left text-sm font-semibold">Costo unit.</th>
              <th class="px-4 py-2 text-left text-sm font-semibold">Total</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="(ing, index) in recetaActual.ingredientes" :key="index">
              <td class="px-4 py-2">{{ getIngredienteNombre(ing.ingredienteId) }}</td>
              <td class="px-4 py-2">{{ ing.cantidad }}</td>
              <td class="px-4 py-2">{{ ing.unidad }}</td>
              <td class="px-4 py-2">{{ formatCurrency(getCostoIngrediente(ing.ingredienteId)) }}</td>
              <td class="px-4 py-2 font-semibold">
                {{ formatCurrency(ing.cantidad * getCostoIngrediente(ing.ingredienteId)) }}
              </td>
            </tr>
          </tbody>
          <tfoot class="bg-gray-50">
            <tr>
              <td colspan="4" class="px-4 py-2 font-semibold text-right">Total:</td>
              <td class="px-4 py-2 font-bold">{{ formatCurrency(recetaActual.costoTotal || 0) }}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div v-else class="text-center text-gray-500 py-12">
        Selecciona un platillo para ver su receta
      </div>
    </div>

    <AppModal :show="showNuevaReceta" title="Nueva Receta" @close="showNuevaReceta = false">
      <div class="space-y-4">
        <AppSelect
          v-model="nuevaReceta.platilloId"
          :options="platillosOptions"
          label="Platillo"
          required
        />
        <AppButton class="w-full" @click="handleCrearReceta">Crear Receta</AppButton>
      </div>
    </AppModal>

</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useInventarioStore } from '@/stores/inventario.store'
import { useMenuStore } from '@/stores/menu.store'
import AppButton from '@/components/ui/AppButton.vue'
import AppSelect from '@/components/ui/AppSelect.vue'
import AppModal from '@/components/ui/AppModal.vue'
import { formatCurrency } from '@/utils/formatters'

const toast = useToast()
const inventarioStore = useInventarioStore()
const menuStore = useMenuStore()

const platilloSeleccionado = ref('')
const showNuevaReceta = ref(false)
const nuevaReceta = ref({
  platilloId: '',
})

const recetas = computed(() => inventarioStore.recetas)
const platillos = computed(() => menuStore.platillosActivos)

const platillosOptions = computed(() =>
  platillos.value.map((p) => ({ value: p.id, label: p.nombre }))
)

const recetaActual = computed(() => {
  if (!platilloSeleccionado.value) return null
  return recetas.value.find((r) => r.platilloId === platilloSeleccionado.value)
})

function getPlatilloNombre(id: string): string {
  const platillo = menuStore.getPlatilloById(id)
  return platillo?.nombre || 'N/A'
}

function getPlatilloPrecio(id: string): number {
  const platillo = menuStore.getPlatilloById(id)
  return platillo?.precio || 0
}

function getIngredienteNombre(id: string): string {
  const ingrediente = inventarioStore.getIngredienteById(id)
  return ingrediente?.nombre || 'N/A'
}

function getCostoIngrediente(id: string): number {
  const ingrediente = inventarioStore.getIngredienteById(id)
  return ingrediente?.costoUnitario || 0
}

function calcularMargen(receta: any): number {
  if (!receta.costoTotal) return 0
  const precio = getPlatilloPrecio(receta.platilloId)
  if (!precio) return 0
  return Math.round(((precio - receta.costoTotal) / precio) * 100)
}

function handleCrearReceta() {
  if (!nuevaReceta.value.platilloId) {
    toast.error('Selecciona un platillo')
    return
  }
  // TODO: Implementar editor completo de receta
  toast.info('Funcionalidad en desarrollo - requiere editor completo')
}

watch(platilloSeleccionado, () => {
  if (platilloSeleccionado.value && !recetaActual.value) {
    toast.info('Este platillo no tiene receta definida')
  }
})

onMounted(() => {
  inventarioStore.cargarInventario()
  menuStore.cargarMenu()
})
</script>


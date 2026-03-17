<template>
  <div class="flex h-screen">
      <!-- Menú lateral izquierdo -->
      <div class="w-1/2 overflow-y-auto p-4 border-r">
        <div class="mb-4">
          <AppInput
            v-model="busqueda"
            placeholder="🔍 Buscar platillo..."
            type="text"
          />
        </div>

        <div class="flex gap-2 mb-4 flex-wrap">
          <button
            v-for="cat in categorias"
            :key="cat.id"
            :class="[
              'px-3 py-1 rounded-lg text-sm font-medium',
              categoriaSeleccionada === cat.id
                ? 'bg-primary-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200',
            ]"
            @click="categoriaSeleccionada = cat.id"
          >
            {{ cat.nombre }}
          </button>
        </div>

        <div class="grid grid-cols-3 gap-3">
          <PlatilloCard
            v-for="platillo in platillosFiltrados"
            :key="platillo.id"
            :platillo="platillo"
            @click.stop="handlePlatilloClick(platillo)"
          />
        </div>
      </div>

      <!-- Orden actual lateral derecho -->
      <div class="w-1/2 overflow-y-auto p-4 bg-gray-50">
        <div class="mb-4">
          <h2 class="text-xl font-bold mb-2">ORDEN ACTUAL</h2>
          <div class="text-sm text-gray-600">
            Mesa {{ orden?.mesaNumero }} · {{ orden?.items.length || 0 }} items
          </div>
        </div>

        <div class="space-y-2 mb-4">
          <div
            v-for="item in orden?.items"
            :key="item.id"
            class="bg-white p-3 rounded-lg border"
          >
            <div class="flex justify-between items-start">
              <div class="flex-1">
                <div class="font-semibold">
                  {{ item.cantidad }}x {{ item.platilloNombre }}
                </div>
                <div class="text-sm text-gray-600">
                  {{ formatCurrency(item.precioUnitario) }} c/u
                </div>
                <div v-if="item.modificadores.length > 0" class="text-xs text-gray-500 mt-1">
                  {{ item.modificadores.join(', ') }}
                </div>
                <div v-if="item.notaEspecial" class="text-xs text-orange-600 mt-1">
                  Nota: {{ item.notaEspecial }}
                </div>
              </div>
              <div class="flex items-center gap-2">
                <span class="font-semibold">
                  {{ formatCurrency(item.precioUnitario * item.cantidad) }}
                </span>
                <button
                  v-if="item.status === 'pendiente'"
                  class="text-red-600 hover:text-red-800"
                  @click="handleEliminarItem(item.id)"
                >
                  🗑️
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="border-t pt-4 mb-4">
          <div class="flex justify-between mb-2">
            <span>Subtotal:</span>
            <span class="font-semibold">{{ formatCurrency(orden?.subtotal || 0) }}</span>
          </div>
          <div class="flex justify-between mb-2">
            <span>Descuento:</span>
            <span class="font-semibold text-red-600">
              -{{ formatCurrency(orden?.descuento || 0) }}
            </span>
          </div>
          <div class="flex justify-between mb-2">
            <span>IVA (16%):</span>
            <span class="font-semibold">{{ formatCurrency(orden?.iva || 0) }}</span>
          </div>
          <div class="flex justify-between text-xl font-bold border-t pt-2">
            <span>Total:</span>
            <span>{{ formatCurrency(orden?.total || 0) }}</span>
          </div>
        </div>

        <div class="flex gap-2">
          <AppButton variant="outline" @click="handleLimpiar">🗑️ Limpiar</AppButton>
          <AppButton @click="handleEnviarACocina">📤 Enviar a Cocina</AppButton>
        </div>
        <AppButton class="w-full mt-2" variant="success" @click="handleCobrar">
          💰 Cobrar Mesa
        </AppButton>
      </div>
    </div>

    <ModificadoresModal
      :show="showModificadores"
      :platillo="platilloSeleccionado"
      :modificadores="modificadoresDisponibles"
      @close="showModificadores = false"
      @agregar="handleAgregarItem"
    />
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import type { Platillo } from '@/types'
import { PlatilloStatus } from '@/types'
import { useOrdenesStore } from '@/stores/ordenes.store'
import { useMenuStore } from '@/stores/menu.store'
import AppInput from '@/components/ui/AppInput.vue'
import AppButton from '@/components/ui/AppButton.vue'
import PlatilloCard from '@/components/comandas/PlatilloCard.vue'
import ModificadoresModal from '@/components/comandas/ModificadoresModal.vue'
import { formatCurrency } from '@/utils/formatters'

const route = useRoute()
const router = useRouter()
const toast = useToast()

const ordenesStore = useOrdenesStore()
const menuStore = useMenuStore()

const ordenId = computed(() => route.params.id as string)
const orden = computed(() => ordenesStore.getOrdenById(ordenId.value))

const busqueda = ref('')
const categoriaSeleccionada = ref<string>('')
const showModificadores = ref(false)
const platilloSeleccionado = ref<Platillo | null>(null)

const categorias = computed(() => menuStore.categoriasActivas)
const platillos = computed(() => menuStore.platillosActivos)

const platillosFiltrados = computed(() => {
  let filtered = platillos.value

  if (categoriaSeleccionada.value) {
    filtered = filtered.filter((p) => p.categoriaId === categoriaSeleccionada.value)
  }

  if (busqueda.value) {
    const q = busqueda.value.toLowerCase()
    filtered = filtered.filter(
      (p) => p.nombre.toLowerCase().includes(q) || p.descripcion.toLowerCase().includes(q)
    )
  }

  return filtered
})

const modificadoresDisponibles = computed(() => {
  if (!platilloSeleccionado.value) return []
  return menuStore.getModificadoresByIds(platilloSeleccionado.value.modificadoresIds)
})

function handlePlatilloClick(platillo: Platillo) {
  if (!platillo.disponible) {
    toast.error('Platillo no disponible')
    return
  }
  platilloSeleccionado.value = platillo
  showModificadores.value = true
}

const agregandoItem = ref(false)

function handleAgregarItem(cantidad: number, modificadores: string[], notaEspecial?: string) {
  if (!platilloSeleccionado.value || !orden.value || agregandoItem.value) return

  agregandoItem.value = true
  const result = ordenesStore.agregarItem(
    orden.value.id,
    platilloSeleccionado.value.id,
    cantidad,
    modificadores,
    notaEspecial
  )

  if (result.success) {
    toast.success('Platillo agregado a la orden')
    showModificadores.value = false
    platilloSeleccionado.value = null
  } else {
    toast.error(result.error || 'Error al agregar platillo')
  }

  setTimeout(() => {
    agregandoItem.value = false
  }, 500)
}

function handleEliminarItem(itemId: string) {
  if (!orden.value) return

  const result = ordenesStore.eliminarItem(orden.value.id, itemId)
  if (result.success) {
    toast.success('Item eliminado')
  } else {
    toast.error(result.error || 'Error al eliminar item')
  }
}

function handleEnviarACocina() {
  if (!orden.value || orden.value.items.length === 0) {
    toast.error('No hay items para enviar')
    return
  }

  const result = ordenesStore.enviarACocina(orden.value.id)
  if (result.success) {
    toast.success('Orden enviada a cocina')
  } else {
    toast.error(result.error || 'Error al enviar a cocina')
  }
}

function handleLimpiar() {
  if (!orden.value) return
  if (confirm('¿Limpiar toda la orden?')) {
    orden.value.items = []
    ordenesStore.actualizarOrden(orden.value.id, { items: [] })
  }
}

function handleCobrar() {
  if (!orden.value) return
  router.push(`/cobro/${orden.value.id}`)
}

onMounted(() => {
  menuStore.cargarMenu()
  ordenesStore.cargarOrdenes()
})
</script>

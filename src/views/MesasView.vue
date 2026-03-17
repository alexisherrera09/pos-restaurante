<template>
  <div class="p-6">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold text-gray-900">Mapa de Mesas</h1>
        <div class="flex gap-2">
          <AppButton variant="outline" @click="cargarMesas">
            🔄 Actualizar
          </AppButton>
        </div>
      </div>

      <div class="mb-4 flex gap-4">
        <AppSelect
          v-model="zonaFiltro"
          :options="zonasOptions"
          placeholder="Todas las zonas"
        />
        <AppSelect
          v-model="estadoFiltro"
          :options="estadosOptions"
          placeholder="Todos los estados"
        />
      </div>

      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
        <MesaCard
          v-for="mesa in mesasFiltradas"
          :key="mesa.id"
          :mesa="mesa"
          :total="getTotalMesa(mesa.id)"
          :personas="getPersonasMesa(mesa.id)"
          @click="handleMesaClick(mesa)"
        />
      </div>

      <div class="flex gap-4 text-sm">
        <span class="flex items-center gap-2">
          <span class="w-4 h-4 bg-green-500 rounded"></span>
          Disponible ({{ mesasDisponibles.length }})
        </span>
        <span class="flex items-center gap-2">
          <span class="w-4 h-4 bg-red-500 rounded"></span>
          Ocupada ({{ mesasOcupadas.length }})
        </span>
        <span class="flex items-center gap-2">
          <span class="w-4 h-4 bg-yellow-500 rounded"></span>
          Cuenta ({{ mesasCuenta.length }})
        </span>
        <span class="flex items-center gap-2">
          <span class="w-4 h-4 bg-purple-500 rounded"></span>
          Por Limpiar ({{ mesasPorLimpiar.length }})
        </span>
      </div>
    </div>

    <AbrirMesaModal
      v-if="mesaSeleccionada"
      :show="showModal"
      :mesa="mesaSeleccionada"
      :mesero-nombre="sesion?.nombre || ''"
      @close="showModal = false"
      @marcar-lista="handleMarcarLista"
      @abrir="handleAbrirMesa"
    />
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import type { Mesa } from '@/types'
import { MesaStatus } from '@/types'
import { useMesasStore } from '@/stores/mesas.store'
import { useOrdenesStore } from '@/stores/ordenes.store'
import { useAuthStore } from '@/stores/auth.store'
import AppButton from '@/components/ui/AppButton.vue'
import AppSelect from '@/components/ui/AppSelect.vue'
import MesaCard from '@/components/mesas/MesaCard.vue'
import AbrirMesaModal from '@/components/mesas/AbrirMesaModal.vue'

const router = useRouter()
const mesasStore = useMesasStore()
const ordenesStore = useOrdenesStore()
const authStore = useAuthStore()

const sesion = computed(() => authStore.sesion)

const zonaFiltro = ref('')
const estadoFiltro = ref('')
const showModal = ref(false)
const mesaSeleccionada = ref<Mesa | null>(null)

const mesas = computed(() => mesasStore.getMesas())
const mesasDisponibles = computed(() => mesasStore.mesasDisponibles)
const mesasOcupadas = computed(() => mesasStore.mesasOcupadas)
const mesasPorLimpiar = computed(() => mesasStore.mesasPorLimpiar)

const zonasOptions = computed(() => {
  const zonas = new Set(mesas.value.map((m) => m.zona))
  return [
    { value: '', label: 'Todas' },
    ...Array.from(zonas).map((z) => ({ value: z, label: z })),
  ]
})

const estadosOptions = [
  { value: '', label: 'Todos' },
  { value: MesaStatus.DISPONIBLE, label: 'Disponible' },
  { value: MesaStatus.OCUPADA, label: 'Ocupada' },
  { value: MesaStatus.CUENTA_PEDIDA, label: 'Cuenta' },
  { value: MesaStatus.POR_LIMPIAR, label: 'Por Limpiar' },
]

const mesasFiltradas = computed(() => {
  let filtered = mesas.value

  if (zonaFiltro.value) {
    filtered = filtered.filter((m) => m.zona === zonaFiltro.value)
  }

  if (estadoFiltro.value) {
    filtered = filtered.filter((m) => m.status === estadoFiltro.value)
  }

  return filtered.filter((m) => m.activa)
})

const mesasCuenta = computed(() =>
  mesas.value.filter((m) => m.status === MesaStatus.CUENTA_PEDIDA)
)

function getTotalMesa(mesaId: string): number | undefined {
  const orden = ordenesStore.getOrdenActivaPorMesa(mesaId)
  return orden?.total
}

function getPersonasMesa(mesaId: string): number | undefined {
  // TODO: obtener de la orden cuando se implemente
  return undefined
}

function handleMesaClick(mesa: Mesa) {
  if (mesa.status === MesaStatus.POR_LIMPIAR) {
    mesaSeleccionada.value = mesa
    showModal.value = true
  } else if (mesa.status === MesaStatus.DISPONIBLE) {
    mesaSeleccionada.value = mesa
    showModal.value = true
  } else if (mesa.status === MesaStatus.OCUPADA) {
    // Ir a comanda
    const orden = ordenesStore.getOrdenActivaPorMesa(mesa.id)
    if (orden) {
      router.push(`/comanda/${orden.id}`)
    }
  } else if (mesa.status === MesaStatus.CUENTA_PEDIDA) {
    // Ir a cobro
    const orden = ordenesStore.getOrdenActivaPorMesa(mesa.id)
    if (orden) {
      router.push(`/cobro/${orden.id}`)
    }
  }
}

function handleMarcarLista() {
  if (mesaSeleccionada.value) {
    mesasStore.marcarComoDisponible(mesaSeleccionada.value.id)
    showModal.value = false
    mesaSeleccionada.value = null
  }
}

function handleAbrirMesa(personas: number, nota?: string) {
  if (!mesaSeleccionada.value || !sesion.value) return

  const result = mesasStore.abrirMesa(mesaSeleccionada.value.id, personas, sesion.value.usuarioId)

  if (result.success && result.ordenId) {
    showModal.value = false
    mesaSeleccionada.value = null
    router.push(`/comanda/${result.ordenId}`)
  }
}

function cargarMesas() {
  mesasStore.cargarMesas()
  ordenesStore.cargarOrdenes()
}

onMounted(() => {
  cargarMesas()
})
</script>

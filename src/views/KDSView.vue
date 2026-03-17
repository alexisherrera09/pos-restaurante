<template>
  <div class="min-h-screen bg-gray-900 text-white p-6 -m-4">
    <div class="mb-6 flex justify-between items-center">
      <h1 class="text-3xl font-bold">🍳 COCINA</h1>
      <div class="text-lg">{{ new Date().toLocaleTimeString('es-MX') }}</div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      <div
        v-for="orden in ordenesEnCocina"
        :key="orden.id"
        :class="[
          'bg-gray-800 rounded-lg p-4 border-2',
          getOrdenClass(orden),
        ]"
      >
        <div class="flex justify-between items-start mb-2">
          <div>
            <div class="text-xl font-bold">
              {{ orden.mesaId ? `Mesa ${orden.mesaNumero}` : 'Delivery' }}
            </div>
            <div class="text-sm text-gray-400">{{ getTiempoTranscurrido(orden) }}</div>
            <div class="text-xs text-gray-500">Ronda {{ orden.rondas }}</div>
          </div>
        </div>

        <div class="space-y-2 mt-4">
          <div
            v-for="item in orden.items"
            :key="item.id"
            :class="[
              'p-2 rounded',
              getItemClass(item),
            ]"
          >
            <div class="flex justify-between items-center">
              <div>
                <div class="font-medium">{{ item.cantidad }}x {{ item.platilloNombre }}</div>
                <div v-if="item.modificadores.length" class="text-xs text-orange-400">
                  {{ item.modificadores.join(', ') }}
                </div>
                <div v-if="item.notaEspecial" class="text-xs text-yellow-400">
                  Nota: {{ item.notaEspecial }}
                </div>
              </div>
              <button
                v-if="item.status === 'en_preparacion'"
                class="px-3 py-1 bg-green-600 rounded hover:bg-green-700"
                @click="handleMarcarListo(orden.id, item.id)"
              >
                ✅
              </button>
              <span v-else class="text-green-400">✓</span>
            </div>
          </div>
        </div>

        <button
          v-if="todosListos(orden)"
          class="w-full mt-4 px-4 py-2 bg-green-600 rounded hover:bg-green-700 font-semibold"
          @click="handleMesaLista(orden.id)"
        >
          ✅ Mesa Lista
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useToast } from 'vue-toastification'
import type { Orden } from '@/types'
import { OrdenStatus, PlatilloStatus } from '@/types'
import { useOrdenesStore } from '@/stores/ordenes.store'
import { formatDistanceToNow, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'

const toast = useToast()
const ordenesStore = useOrdenesStore()

const ordenes = computed(() => ordenesStore.ordenesActivas)

const ordenesEnCocina = computed(() => {
  return ordenes.value
    .filter((o) => o.status === OrdenStatus.EN_COCINA || o.status === OrdenStatus.LISTA)
    .sort((a, b) => {
      const timeA = a.items[0]?.enviadoACocinaEn || a.abiertaEn
      const timeB = b.items[0]?.enviadoACocinaEn || b.abiertaEn
      return new Date(timeA).getTime() - new Date(timeB).getTime()
    })
})

const timer = ref(0)

function getTiempoTranscurrido(orden: Orden): string {
  const time = orden.items[0]?.enviadoACocinaEn || orden.abiertaEn
  try {
    return formatDistanceToNow(parseISO(time), { addSuffix: true, locale: es })
  } catch {
    return 'Hace un momento'
  }
}

function getOrdenClass(orden: Orden): string {
  const time = orden.items[0]?.enviadoACocinaEn || orden.abiertaEn
  const minutos = (Date.now() - new Date(time).getTime()) / 60000

  if (minutos > 20) return 'border-red-500'
  if (minutos > 15) return 'border-yellow-500'
  return 'border-gray-600'
}

function getItemClass(item: any): string {
  if (item.status === PlatilloStatus.LISTO || item.status === PlatilloStatus.ENTREGADO) {
    return 'bg-green-900'
  }
  return 'bg-gray-700'
}

function todosListos(orden: Orden): boolean {
  return orden.items.every(
    (i) => i.status === PlatilloStatus.LISTO || i.status === PlatilloStatus.ENTREGADO
  )
}

function handleMarcarListo(ordenId: string, itemId: string) {
  ordenesStore.marcarPlatilloListo(ordenId, itemId)
  toast.success('Platillo marcado como listo')
}

function handleMesaLista(ordenId: string) {
  ordenesStore.marcarMesaLista(ordenId)
  toast.success('Mesa marcada como lista')
}

let intervalId: number | null = null

onMounted(() => {
  ordenesStore.cargarOrdenes()
  intervalId = window.setInterval(() => {
    timer.value++
    ordenesStore.cargarOrdenes()
  }, 60000) // Actualizar cada minuto
})

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId)
})
</script>

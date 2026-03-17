import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Categoria, Modificador, Platillo } from '@/types'
import { useStorage } from '@/composables/useStorage'
import { useInventarioStore } from './inventario.store'

const CATEGORIAS_KEY = 'pos_categorias'
const PLATILLOS_KEY = 'pos_platillos'
const MODIFICADORES_KEY = 'pos_modificadores'

export const useMenuStore = defineStore('menu', () => {
  const categoriasStorage = useStorage<Categoria[]>(CATEGORIAS_KEY)
  const platillosStorage = useStorage<Platillo[]>(PLATILLOS_KEY)
  const modificadoresStorage = useStorage<Modificador[]>(MODIFICADORES_KEY)

  const categorias = ref<Categoria[]>(categoriasStorage.read([]))
  const platillos = ref<Platillo[]>(platillosStorage.read([]))
  const modificadores = ref<Modificador[]>(modificadoresStorage.read([]))

  const categoriasActivas = computed(() =>
    categorias.value.filter((c) => c.activa).sort((a, b) => a.orden - b.orden)
  )

  const platillosActivos = computed(() =>
    platillos.value.filter((p) => p.activo && p.disponible)
  )

  const platillosPorCategoria = computed(() => {
    const grouped: Record<string, Platillo[]> = {}
    for (const platillo of platillosActivos.value) {
      const categoriaId = platillo?.categoriaId
      if (categoriaId && platillo) {
        if (!grouped[categoriaId]) grouped[categoriaId] = []
        grouped[categoriaId].push(platillo)
      }
    }
    return grouped
  })

  function getCategoriaById(id: string): Categoria | undefined {
    return categorias.value.find((c) => c.id === id)
  }

  function getPlatilloById(id: string): Platillo | undefined {
    return platillos.value.find((p) => p.id === id)
  }

  function getModificadoresByIds(ids: string[]): Modificador[] {
    return modificadores.value.filter((m) => ids.includes(m.id))
  }

  function verificarDisponibilidad(platilloId: string): boolean {
    const platillo = getPlatilloById(platilloId)
    if (!platillo || !platillo.activo) return false

    // Verificar inventario si hay receta
    const inventarioStore = useInventarioStore()
    const receta = inventarioStore.getRecetaPorPlatillo(platilloId)
    if (receta) {
      const tieneStock = inventarioStore.verificarStockReceta(receta.id)
      if (!tieneStock) {
        actualizarPlatillo(platilloId, { disponible: false })
        return false
      }
    }

    return platillo.disponible
  }

  function actualizarPlatillo(id: string, updates: Partial<Platillo>): void {
    const index = platillos.value.findIndex((p) => p.id === id)
    if (index === -1) return
    const platillo = platillos.value[index]
    platillos.value[index] = { ...platillo, ...updates } as Platillo
    platillosStorage.write(platillos.value)
  }

  function cargarMenu(): void {
    categorias.value = categoriasStorage.read([])
    platillos.value = platillosStorage.read([])
    modificadores.value = modificadoresStorage.read([])
  }

  return {
    categorias,
    platillos,
    modificadores,
    categoriasActivas,
    platillosActivos,
    platillosPorCategoria,
    getCategoriaById,
    getPlatilloById,
    getModificadoresByIds,
    verificarDisponibilidad,
    actualizarPlatillo,
    cargarMenu,
  }
})

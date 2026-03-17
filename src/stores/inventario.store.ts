import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type {
  Ingrediente,
  MovimientoInventario,
  Receta,
  RecetaIngrediente,
} from '@/types'
import { MovimientoInventarioTipo } from '@/types'
import { useStorage } from '@/composables/useStorage'

const INGREDIENTES_KEY = 'pos_ingredientes'
const RECETAS_KEY = 'pos_recetas'
const MOVIMIENTOS_KEY = 'pos_movimientos_inventario'

function nowIso(): string {
  return new Date().toISOString()
}

function generateId(): string {
  return `mov_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export const useInventarioStore = defineStore('inventario', () => {
  const ingredientesStorage = useStorage<Ingrediente[]>(INGREDIENTES_KEY)
  const recetasStorage = useStorage<Receta[]>(RECETAS_KEY)
  const movimientosStorage = useStorage<MovimientoInventario[]>(MOVIMIENTOS_KEY)

  const ingredientes = ref<Ingrediente[]>(ingredientesStorage.read([]))
  const recetas = ref<Receta[]>(recetasStorage.read([]))
  const movimientos = ref<MovimientoInventario[]>(movimientosStorage.read([]))

  const ingredientesBajoStock = computed(() =>
    ingredientes.value.filter(
      (i) => i.activo && i.stockActual <= i.stockMinimo
    )
  )

  function getIngredienteById(id: string): Ingrediente | undefined {
    return ingredientes.value.find((i) => i.id === id)
  }

  function getRecetaPorPlatillo(platilloId: string): Receta | undefined {
    return recetas.value.find((r) => r.platilloId === platilloId)
  }

  function getRecetaById(id: string): Receta | undefined {
    return recetas.value.find((r) => r.id === id)
  }

  function verificarStockReceta(recetaId: string): boolean {
    const receta = getRecetaById(recetaId)
    if (!receta) return false

    return receta.ingredientes.every((ing) => {
      const ingrediente = getIngredienteById(ing.ingredienteId)
      if (!ingrediente || !ingrediente.activo) return false

      // Convertir cantidad a la unidad base del ingrediente
      const cantidadNecesaria = convertirUnidad(
        ing.cantidad,
        ing.unidad,
        ingrediente.unidad
      )

      return ingrediente.stockActual >= cantidadNecesaria
    })
  }

  function convertirUnidad(
    cantidad: number,
    desdeUnidad: string,
    haciaUnidad: string
  ): number {
    if (desdeUnidad === haciaUnidad) return cantidad

    // Conversiones básicas (kg <-> g, L <-> ml)
    if (desdeUnidad === 'g' && haciaUnidad === 'kg') return cantidad / 1000
    if (desdeUnidad === 'kg' && haciaUnidad === 'g') return cantidad * 1000
    if (desdeUnidad === 'ml' && haciaUnidad === 'L') return cantidad / 1000
    if (desdeUnidad === 'L' && haciaUnidad === 'ml') return cantidad * 1000

    return cantidad // Si no hay conversión, retornar igual
  }

  function registrarEntrada(
    ingredienteId: string,
    cantidad: number,
    usuarioId: string,
    ordenCompraId?: string
  ): void {
    const ingrediente = getIngredienteById(ingredienteId)
    if (!ingrediente) return

    ingrediente.stockActual += cantidad
    ingrediente.ultimaActualizacion = nowIso()
    ingredientesStorage.write(ingredientes.value)

    const movimiento: MovimientoInventario = {
      id: generateId(),
      ingredienteId,
      tipo: MovimientoInventarioTipo.ENTRADA,
      cantidad,
      ordenCompraId,
      usuarioId,
      fecha: nowIso(),
    }

    movimientos.value.push(movimiento)
    movimientosStorage.write(movimientos.value)
  }

  function descontarPorReceta(
    recetaId: string,
    cantidad: number,
    ordenId: string,
    usuarioId: string
  ): { success: boolean; error?: string } {
    const receta = getRecetaById(recetaId)
    if (!receta) return { success: false, error: 'Receta no encontrada' }

    // Verificar stock antes de descontar
    if (!verificarStockReceta(recetaId)) {
      return { success: false, error: 'Stock insuficiente' }
    }

    receta.ingredientes.forEach((ing) => {
      const ingrediente = getIngredienteById(ing.ingredienteId)
      if (!ingrediente) return

      const cantidadNecesaria = convertirUnidad(
        ing.cantidad * cantidad,
        ing.unidad,
        ingrediente.unidad
      )

      ingrediente.stockActual -= cantidadNecesaria
      if (ingrediente.stockActual < 0) ingrediente.stockActual = 0

      ingrediente.ultimaActualizacion = nowIso()

      const movimiento: MovimientoInventario = {
        id: generateId(),
        ingredienteId: ing.ingredienteId,
        tipo: MovimientoInventarioTipo.SALIDA_VENTA,
        cantidad: -cantidadNecesaria,
        ordenId,
        usuarioId,
        fecha: nowIso(),
      }

      movimientos.value.push(movimiento)
    })

    ingredientesStorage.write(ingredientes.value)
    movimientosStorage.write(movimientos.value)

    return { success: true }
  }

  function ajusteInventario(
    ingredienteId: string,
    cantidad: number,
    motivo: string,
    usuarioId: string
  ): void {
    const ingrediente = getIngredienteById(ingredienteId)
    if (!ingrediente) return

    ingrediente.stockActual += cantidad
    if (ingrediente.stockActual < 0) ingrediente.stockActual = 0
    ingrediente.ultimaActualizacion = nowIso()
    ingredientesStorage.write(ingredientes.value)

    const movimiento: MovimientoInventario = {
      id: generateId(),
      ingredienteId,
      tipo:
        cantidad > 0
          ? MovimientoInventarioTipo.AJUSTE_MANUAL
          : MovimientoInventarioTipo.AJUSTE_MERMA,
      cantidad,
      motivo,
      usuarioId,
      fecha: nowIso(),
    }

    movimientos.value.push(movimiento)
    movimientosStorage.write(movimientos.value)
  }

  function actualizarIngrediente(id: string, updates: Partial<Ingrediente>): void {
    const index = ingredientes.value.findIndex((i) => i.id === id)
    if (index === -1) return
    const ingrediente = ingredientes.value[index]
    ingredientes.value[index] = { ...ingrediente, ...updates, ultimaActualizacion: nowIso() } as Ingrediente
    ingredientesStorage.write(ingredientes.value)
  }

  function guardarReceta(receta: Receta): void {
    const index = recetas.value.findIndex((r) => r.id === receta.id)
    if (index === -1) {
      recetas.value.push(receta)
    } else {
      recetas.value[index] = receta
    }
    recetasStorage.write(recetas.value)
  }

  function cargarInventario(): void {
    ingredientes.value = ingredientesStorage.read([])
    recetas.value = recetasStorage.read([])
    movimientos.value = movimientosStorage.read([])
  }

  return {
    ingredientes,
    recetas,
    movimientos,
    ingredientesBajoStock,
    getIngredienteById,
    getRecetaPorPlatillo,
    getRecetaById,
    verificarStockReceta,
    convertirUnidad,
    registrarEntrada,
    descontarPorReceta,
    ajusteInventario,
    actualizarIngrediente,
    guardarReceta,
    cargarInventario,
  }
})

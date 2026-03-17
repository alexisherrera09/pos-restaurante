import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Reservacion } from '@/types'
import { ReservacionStatus } from '@/types'
import { useStorage } from '@/composables/useStorage'
import { format, parseISO, isBefore, addMinutes, isAfter } from 'date-fns'

const RESERVACIONES_KEY = 'pos_reservaciones'

function nowIso(): string {
  return new Date().toISOString()
}

function generateId(): string {
  return `res_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export const useReservacionesStore = defineStore('reservaciones', () => {
  const reservacionesStorage = useStorage<Reservacion[]>(RESERVACIONES_KEY)
  const reservaciones = ref<Reservacion[]>(reservacionesStorage.read([]))

  const reservacionesPendientes = computed(() =>
    reservaciones.value.filter((r) => r.status === ReservacionStatus.PENDIENTE)
  )

  const reservacionesHoy = computed(() => {
    const hoy = format(new Date(), 'yyyy-MM-dd')
    return reservaciones.value.filter((r) => r.fecha === hoy)
  })

  function getReservacionById(id: string): Reservacion | undefined {
    return reservaciones.value.find((r) => r.id === id)
  }

  function getReservacionesPorFecha(fecha: string): Reservacion[] {
    return reservaciones.value
      .filter((r) => r.fecha === fecha)
      .sort((a, b) => a.hora.localeCompare(b.hora))
  }

  function verificarDisponibilidad(
    mesaId: string,
    fecha: string,
    hora: string
  ): { disponible: boolean; conflicto?: Reservacion } {
    const reservacionesMesa = reservaciones.value.filter(
      (r) =>
        r.mesaId === mesaId &&
        r.fecha === fecha &&
        r.status !== ReservacionStatus.CANCELADA &&
        r.status !== ReservacionStatus.COMPLETADA &&
        r.status !== ReservacionStatus.NO_SHOW
    )

    const horaReserva = parseISO(`${fecha}T${hora}`)
    const horaFinReserva = addMinutes(horaReserva, 120) // 2 horas de duración estimada

    for (const res of reservacionesMesa) {
      const horaExistente = parseISO(`${res.fecha}T${res.hora}`)
      const horaFinExistente = addMinutes(horaExistente, 120)

      // Verificar si hay traslape
      if (
        (isAfter(horaReserva, horaExistente) && isBefore(horaReserva, horaFinExistente)) ||
        (isAfter(horaFinReserva, horaExistente) && isBefore(horaFinReserva, horaFinExistente)) ||
        (isBefore(horaReserva, horaExistente) && isAfter(horaFinReserva, horaFinExistente))
      ) {
        return { disponible: false, conflicto: res }
      }
    }

    return { disponible: true }
  }

  function crearReservacion(data: {
    clienteNombre: string
    clienteTelefono: string
    fecha: string
    hora: string
    personas: number
    mesaId?: string
    ocasion?: string
    notas?: string
    sucursalId: string
  }): { success: boolean; reservacionId?: string; error?: string } {
    // Verificar disponibilidad si hay mesa asignada
    if (data.mesaId) {
      const disponibilidad = verificarDisponibilidad(data.mesaId, data.fecha, data.hora)
      if (!disponibilidad.disponible) {
        return {
          success: false,
          error: 'La mesa no está disponible en ese horario',
        }
      }
    }

    const reservacionId = generateId()
    const nuevaReservacion: Reservacion = {
      id: reservacionId,
      clienteNombre: data.clienteNombre,
      clienteTelefono: data.clienteTelefono,
      fecha: data.fecha,
      hora: data.hora,
      personas: data.personas,
      mesaId: data.mesaId,
      status: ReservacionStatus.PENDIENTE,
      ocasion: data.ocasion,
      notas: data.notas,
      sucursalId: data.sucursalId,
      creadaEn: nowIso(),
    }

    reservaciones.value.push(nuevaReservacion)
    reservacionesStorage.write(reservaciones.value)

    return { success: true, reservacionId }
  }

  function confirmarReservacion(id: string): void {
    const reservacion = getReservacionById(id)
    if (reservacion) {
      reservacion.status = ReservacionStatus.CONFIRMADA
      reservacionesStorage.write(reservaciones.value)
    }
  }

  function cancelarReservacion(id: string): void {
    const reservacion = getReservacionById(id)
    if (reservacion) {
      reservacion.status = ReservacionStatus.CANCELADA
      reservacionesStorage.write(reservaciones.value)
    }
  }

  function completarReservacion(id: string): void {
    const reservacion = getReservacionById(id)
    if (reservacion) {
      reservacion.status = ReservacionStatus.COMPLETADA
      reservacionesStorage.write(reservaciones.value)
    }
  }

  function marcarNoShow(id: string): void {
    const reservacion = getReservacionById(id)
    if (reservacion) {
      reservacion.status = ReservacionStatus.NO_SHOW
      reservacionesStorage.write(reservaciones.value)
    }
  }

  function actualizarReservacion(id: string, updates: Partial<Reservacion>): void {
    const index = reservaciones.value.findIndex((r) => r.id === id)
    if (index === -1) return
    const reservacion = reservaciones.value[index]
    reservaciones.value[index] = { ...reservacion, ...updates } as Reservacion
    reservacionesStorage.write(reservaciones.value)
  }

  function cargarReservaciones(): void {
    reservaciones.value = reservacionesStorage.read([])
  }

  return {
    reservaciones,
    reservacionesPendientes,
    reservacionesHoy,
    getReservacionById,
    getReservacionesPorFecha,
    verificarDisponibilidad,
    crearReservacion,
    confirmarReservacion,
    cancelarReservacion,
    completarReservacion,
    marcarNoShow,
    actualizarReservacion,
    cargarReservaciones,
  }
})

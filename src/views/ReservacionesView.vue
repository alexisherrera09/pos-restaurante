<template>

    <div class="p-6">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold">📅 Reservaciones</h1>
        <AppButton @click="showNuevaReserva = true">+ Nueva Reserva</AppButton>
      </div>

      <div class="mb-4">
        <input
          v-model="fechaSeleccionada"
          type="date"
          class="w-full px-3 py-2 border border-gray-300 rounded-lg"
        />
      </div>

      <div class="bg-white rounded-lg p-4">
        <h3 class="font-semibold mb-4">Reservas del {{ fechaSeleccionada ? formatDate(fechaSeleccionada) : '' }}</h3>
        <div class="space-y-2">
          <div
            v-for="reserva in reservacionesDelDia"
            :key="reserva.id"
            class="p-3 border rounded-lg"
          >
            <div class="flex justify-between items-start">
              <div>
                <div class="font-semibold">{{ reserva.hora }} · {{ reserva.clienteNombre }}</div>
                <div class="text-sm text-gray-600">{{ reserva.personas }} personas</div>
                <div v-if="reserva.mesaId" class="text-sm text-gray-600">Mesa {{ reserva.mesaId }}</div>
              </div>
              <AppBadge :variant="getStatusBadge(reserva.status)">
                {{ getStatusText(reserva.status) }}
              </AppBadge>
            </div>
            <div class="mt-2 flex gap-2">
              <AppButton
                v-if="reserva.status === 'pendiente'"
                size="sm"
                @click="confirmarReserva(reserva.id)"
              >
                Confirmar
              </AppButton>
              <AppButton
                size="sm"
                variant="danger"
                @click="cancelarReserva(reserva.id)"
              >
                Cancelar
              </AppButton>
            </div>
          </div>
        </div>
      </div>
    </div>

    <AppModal :show="showNuevaReserva" title="Nueva Reservación" @close="showNuevaReserva = false">
      <div class="space-y-4">
        <AppInput v-model="nuevaReserva.clienteNombre" label="Nombre del cliente" required />
        <AppInput v-model="nuevaReserva.clienteTelefono" label="Teléfono" required />
        <div>
          <label class="block text-sm font-medium mb-1">Fecha <span class="text-red-600">*</span></label>
          <input
            v-model="nuevaReserva.fecha"
            type="date"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-lg"
          />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Hora <span class="text-red-600">*</span></label>
          <input
            v-model="nuevaReserva.hora"
            type="time"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-lg"
          />
        </div>
        <AppInput
          v-model.number="nuevaReserva.personas"
          label="Número de personas"
          type="number"
          required
        />
        <AppButton class="w-full" @click="handleCrearReserva">Crear Reservación</AppButton>
      </div>
    </AppModal>

</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { ReservacionStatus } from '@/types'
import { useReservacionesStore } from '@/stores/reservaciones.store'
import { useAuthStore } from '@/stores/auth.store'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppBadge from '@/components/ui/AppBadge.vue'
import { formatDate } from '@/utils/formatters'

const toast = useToast()
const reservacionesStore = useReservacionesStore()
const authStore = useAuthStore()

const fechaSeleccionada = ref(new Date().toISOString().split('T')[0])
const showNuevaReserva = ref(false)
const nuevaReserva = ref({
  clienteNombre: '',
  clienteTelefono: '',
  fecha: new Date().toISOString().split('T')[0],
  hora: '19:00',
  personas: 2,
})

const reservacionesDelDia = computed(() => {
  const fecha = fechaSeleccionada.value || new Date().toISOString().split('T')[0]
  if (!fecha) return []
  return reservacionesStore.getReservacionesPorFecha(fecha)
})

function getStatusText(status: ReservacionStatus): string {
  const map: Record<ReservacionStatus, string> = {
    pendiente: 'Pendiente',
    confirmada: 'Confirmada',
    cancelada: 'Cancelada',
    completada: 'Completada',
    no_show: 'No Show',
  }
  return map[status] || status
}

function getStatusBadge(status: ReservacionStatus): 'primary' | 'warning' | 'success' | 'danger' {
  if (status === ReservacionStatus.CONFIRMADA) return 'success'
  if (status === ReservacionStatus.PENDIENTE) return 'warning'
  if (status === ReservacionStatus.CANCELADA) return 'danger'
  return 'primary'
}

function handleCrearReserva() {
  if (!authStore.sesion) {
    toast.error('No hay sesión activa')
    return
  }
  
  const fecha = nuevaReserva.value.fecha
  const hora = nuevaReserva.value.hora
  
  if (!fecha || !hora) {
    toast.error('Completa todos los campos')
    return
  }

  const result = reservacionesStore.crearReservacion({
    clienteNombre: nuevaReserva.value.clienteNombre,
    clienteTelefono: nuevaReserva.value.clienteTelefono,
    fecha,
    hora,
    personas: nuevaReserva.value.personas,
    sucursalId: authStore.sesion.sucursalId,
  })

  if (result.success) {
    toast.success('Reservación creada')
    showNuevaReserva.value = false
    nuevaReserva.value = {
      clienteNombre: '',
      clienteTelefono: '',
      fecha: new Date().toISOString().split('T')[0],
      hora: '19:00',
      personas: 2,
    }
  } else {
    toast.error(result.error || 'Error al crear reservación')
  }
}

function confirmarReserva(id: string) {
  reservacionesStore.confirmarReservacion(id)
  toast.success('Reservación confirmada')
}

function cancelarReserva(id: string) {
  reservacionesStore.cancelarReservacion(id)
  toast.success('Reservación cancelada')
}

onMounted(() => {
  reservacionesStore.cargarReservaciones()
})
</script>


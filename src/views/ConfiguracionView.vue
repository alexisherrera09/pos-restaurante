<template>

    <div class="p-6">
      <h1 class="text-2xl font-bold mb-6">⚙️ Configuración</h1>

      <div class="space-y-6">
        <AppCard title="🏢 Datos del negocio">
          <div class="space-y-4">
            <AppInput v-model="config.nombreNegocio" label="Nombre del negocio" />
            <AppInput v-model="config.telefono" label="Teléfono" />
            <AppInput v-model="config.direccion" label="Dirección" />
            <AppInput v-model="config.rfc" label="RFC" />
            <AppInput v-model="config.regimenFiscal" label="Régimen Fiscal" />
            <AppButton @click="guardarConfig">Guardar</AppButton>
          </div>
        </AppCard>

        <AppCard title="⭐ Programa de lealtad">
          <div class="space-y-4">
            <AppInput
              v-model.number="config.puntosXCadaDiez"
              label="Puntos por cada $10 gastados"
              type="number"
            />
            <AppInput
              v-model.number="config.valorPunto"
              label="Valor de cada punto en MXN"
              type="number"
              step="0.01"
            />
            <AppInput
              v-model.number="config.minimoCanjeoPuntos"
              label="Mínimo de puntos para canjear"
              type="number"
            />
            <AppButton @click="guardarConfig">Guardar Configuración</AppButton>
          </div>
        </AppCard>

        <AppCard title="🚗 Delivery">
          <div class="space-y-4">
            <AppInput
              v-model.number="config.costoEnvioFijo"
              label="Costo de envío fijo"
              type="number"
            />
            <AppInput
              v-model.number="config.tiempoEstimadoDelivery"
              label="Tiempo estimado (minutos)"
              type="number"
            />
            <AppButton @click="guardarConfig">Guardar</AppButton>
          </div>
        </AppCard>
      </div>
    </div>

</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useConfigStore } from '@/stores/config.store'
import AppCard from '@/components/ui/AppCard.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppButton from '@/components/ui/AppButton.vue'

const toast = useToast()
const configStore = useConfigStore()

const config = ref({
  nombreNegocio: '',
  telefono: '',
  direccion: '',
  rfc: '',
  regimenFiscal: '',
  puntosXCadaDiez: 1,
  valorPunto: 0.1,
  minimoCanjeoPuntos: 100,
  costoEnvioFijo: 35,
  tiempoEstimadoDelivery: 45,
})

const configActual = computed(() => configStore.getConfig())

function guardarConfig() {
  if (!configActual.value) {
    toast.error('No hay configuración cargada')
    return
  }

  configStore.actualizarConfig(config.value)
  toast.success('Configuración guardada')
}

onMounted(() => {
  configStore.cargarConfig()
  if (configActual.value) {
    config.value = {
      nombreNegocio: configActual.value.nombreNegocio,
      telefono: configActual.value.telefono,
      direccion: configActual.value.direccion,
      rfc: configActual.value.rfc,
      regimenFiscal: configActual.value.regimenFiscal,
      puntosXCadaDiez: configActual.value.puntosXCadaDiez,
      valorPunto: configActual.value.valorPunto,
      minimoCanjeoPuntos: configActual.value.minimoCanjeoPuntos,
      costoEnvioFijo: configActual.value.costoEnvioFijo,
      tiempoEstimadoDelivery: configActual.value.tiempoEstimadoDelivery,
    }
  }
})
</script>


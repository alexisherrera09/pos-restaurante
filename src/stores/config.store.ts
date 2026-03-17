import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { ConfiguracionNegocio } from '@/types'
import { useStorage } from '@/composables/useStorage'

const CONFIG_KEY = 'pos_configuracion'

export const useConfigStore = defineStore('config', () => {
  const configStorage = useStorage<ConfiguracionNegocio | null>(CONFIG_KEY)
  const config = ref<ConfiguracionNegocio | null>(configStorage.read(null))

  function getConfig(): ConfiguracionNegocio | null {
    return config.value
  }

  function actualizarConfig(updates: Partial<ConfiguracionNegocio>): void {
    if (!config.value) return
    config.value = { ...config.value, ...updates } as ConfiguracionNegocio
    configStorage.write(config.value)
  }

  function cargarConfig(): void {
    const loaded = configStorage.read(null)
    config.value = loaded
  }

  return {
    config,
    getConfig,
    actualizarConfig,
    cargarConfig,
  }
})

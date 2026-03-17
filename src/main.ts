/**
 * @fileoverview Punto de entrada principal de la aplicación POS Restaurante
 * @copyright Copyright (c) 2026 Ing. Alexis Salvador Herrera Garcia, DTM
 * @license MIT
 */

import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Toast, { POSITION, type PluginOptions } from 'vue-toastification'
import 'vue-toastification/dist/index.css'

import App from './App.vue'
import router from './router'
import { initializeData } from './data/seed'

// Inicializar datos ANTES de crear la app
initializeData()

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(Toast, {
  timeout: 2500,
  position: POSITION.TOP_RIGHT,
  closeOnClick: true,
  pauseOnHover: true,
  hideProgressBar: false,
} satisfies PluginOptions)

app.mount('#app')

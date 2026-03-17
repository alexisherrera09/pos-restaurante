<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { RouterView, useRouter } from 'vue-router'
import AppHeader from './AppHeader.vue'
import AppSidebar from './AppSidebar.vue'
import { useAuthStore } from '@/stores/auth.store'

const auth = useAuthStore()
const router = useRouter()

let intervalId: number | undefined

onMounted(() => {
  // “Inactividad”: refrescamos expiración al haber navegación/uso de la app.
  intervalId = window.setInterval(() => {
    if (!auth.isAuthenticated) router.replace({ name: 'login' })
  }, 30_000)
})

onUnmounted(() => {
  if (intervalId) window.clearInterval(intervalId)
})
</script>

<template>
  <div class="min-h-screen bg-slate-50">
    <div class="flex min-h-screen">
      <AppSidebar />

      <div class="flex min-w-0 flex-1 flex-col">
        <AppHeader />

        <main class="min-w-0 flex-1 p-4">
          <RouterView />
        </main>
      </div>
    </div>
  </div>
</template>


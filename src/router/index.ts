import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import { canAccess, type AppModule } from '@/utils/permissions'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
    },
    {
      path: '/',
      component: () => import('@/components/layout/AppLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        { path: '', redirect: { name: 'dashboard' } },
        { path: 'dashboard', name: 'dashboard', component: () => import('@/views/DashboardView.vue'), meta: { module: 'reportes' satisfies AppModule } },
        { path: 'mesas', name: 'mesas', component: () => import('@/views/MesasView.vue'), meta: { module: 'mesas' satisfies AppModule } },
        { path: 'comanda/:id', name: 'comanda', component: () => import('@/views/ComandaView.vue'), meta: { module: 'comandas' satisfies AppModule } },
        { path: 'cobro', name: 'cobro-list', component: () => import('@/views/CobroListView.vue'), meta: { module: 'comandas' satisfies AppModule } },
        { path: 'cobro/:id', name: 'cobro', component: () => import('@/views/CobroView.vue'), meta: { module: 'comandas' satisfies AppModule } },
        { path: 'delivery', name: 'delivery', component: () => import('@/views/DeliveryView.vue'), meta: { module: 'delivery' satisfies AppModule } },
        { path: 'clientes', name: 'clientes', component: () => import('@/views/ClientesView.vue'), meta: { module: 'clientes' satisfies AppModule } },
        { path: 'inventario', name: 'inventario', component: () => import('@/views/InventarioView.vue'), meta: { module: 'inventario' satisfies AppModule } },
        { path: 'recetas', name: 'recetas', component: () => import('@/views/RecetasView.vue'), meta: { module: 'recetas' satisfies AppModule } },
        { path: 'reservaciones', name: 'reservaciones', component: () => import('@/views/ReservacionesView.vue'), meta: { module: 'reservaciones' satisfies AppModule } },
        { path: 'compras', name: 'compras', component: () => import('@/views/ComprasView.vue'), meta: { module: 'compras' satisfies AppModule } },
        { path: 'rrhh', name: 'rrhh', component: () => import('@/views/RRHHView.vue'), meta: { module: 'rrhh' satisfies AppModule } },
        { path: 'reportes', name: 'reportes', component: () => import('@/views/ReportesView.vue'), meta: { module: 'reportes' satisfies AppModule } },
        { path: 'configuracion', name: 'configuracion', component: () => import('@/views/ConfiguracionView.vue'), meta: { module: 'configuracion' satisfies AppModule } },
        { path: 'kds', name: 'kds', component: () => import('@/views/KDSView.vue'), meta: { module: 'kds' satisfies AppModule } },
      ],
    },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  if (to.name === 'login') {
    if (auth.isAuthenticated) return { name: 'dashboard' }
    return true
  }

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login' }
  }

  const module = to.meta.module as AppModule | undefined
  const role = auth.sesion?.rol
  if (module && role && !canAccess(role, module)) {
    return { name: 'dashboard' }
  }

  // Actividad => “renueva” expiración (inactividad 8h)
  if (auth.isAuthenticated) auth.touchSession()
  return true
})

export default router

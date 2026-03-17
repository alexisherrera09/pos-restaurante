import { UserRole } from '@/types'

export type AppModule =
  | 'mesas'
  | 'comandas'
  | 'kds'
  | 'delivery'
  | 'clientes'
  | 'lealtad'
  | 'inventario'
  | 'recetas'
  | 'reservaciones'
  | 'compras'
  | 'cfdi'
  | 'rrhh'
  | 'reportes'
  | 'configuracion'

const access: Record<UserRole, Partial<Record<AppModule, boolean>>> = {
  [UserRole.ADMIN]: {
    mesas: true,
    comandas: true,
    kds: true,
    delivery: true,
    clientes: true,
    lealtad: true,
    inventario: true,
    recetas: true,
    reservaciones: true,
    compras: true,
    cfdi: true,
    rrhh: true,
    reportes: true,
    configuracion: true,
  },
  [UserRole.GERENTE]: {
    mesas: true,
    comandas: true,
    kds: true,
    delivery: true,
    clientes: true,
    lealtad: true,
    inventario: true,
    recetas: true,
    reservaciones: true,
    compras: true,
    cfdi: true,
    rrhh: true,
    reportes: true,
    configuracion: false,
  },
  [UserRole.CAJERO]: {
    mesas: true,
    comandas: true,
    kds: false,
    delivery: true,
    clientes: true,
    lealtad: true,
    inventario: false,
    recetas: false,
    reservaciones: true,
    compras: false,
    cfdi: true,
    rrhh: false,
    reportes: false,
    configuracion: false,
  },
  [UserRole.MESERO]: {
    mesas: true,
    comandas: true,
    kds: false,
    delivery: false,
    clientes: true, // 👁️ ver
    lealtad: false,
    inventario: false,
    recetas: false,
    reservaciones: true,
    compras: false,
    cfdi: false,
    rrhh: false,
    reportes: false,
    configuracion: false,
  },
  [UserRole.COCINERO]: {
    mesas: false,
    comandas: false,
    kds: true,
    delivery: false,
    clientes: false,
    lealtad: false,
    inventario: true, // 👁️ ver
    recetas: true, // 👁️ ver
    reservaciones: false,
    compras: false,
    cfdi: false,
    rrhh: false,
    reportes: false,
    configuracion: false,
  },
  [UserRole.REPARTIDOR]: {
    mesas: false,
    comandas: false,
    kds: false,
    delivery: true,
    clientes: false,
    lealtad: false,
    inventario: false,
    recetas: false,
    reservaciones: false,
    compras: false,
    cfdi: false,
    rrhh: false,
    reportes: false,
    configuracion: false,
  },
}

export function canAccess(role: UserRole, module: AppModule): boolean {
  return Boolean(access[role]?.[module])
}


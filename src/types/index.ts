// Tipos centrales del sistema POS (sin backend; LocalStorage como fuente de verdad)

// ─── ENUMS ───────────────────────────────────────────────────────

export enum UserRole {
  ADMIN = 'admin',
  GERENTE = 'gerente',
  CAJERO = 'cajero',
  MESERO = 'mesero',
  COCINERO = 'cocinero',
  REPARTIDOR = 'repartidor',
}

export enum MesaStatus {
  DISPONIBLE = 'disponible',
  OCUPADA = 'ocupada',
  CUENTA_PEDIDA = 'cuenta_pedida',
  POR_LIMPIAR = 'por_limpiar',
  RESERVADA = 'reservada',
  BLOQUEADA = 'bloqueada',
}

export enum OrdenStatus {
  ABIERTA = 'abierta',
  EN_COCINA = 'en_cocina',
  LISTA = 'lista',
  COBRADA = 'cobrada',
  CANCELADA = 'cancelada',
}

export enum PlatilloStatus {
  PENDIENTE = 'pendiente',
  EN_PREPARACION = 'en_preparacion',
  LISTO = 'listo',
  ENTREGADO = 'entregado',
}

export enum MetodoPago {
  EFECTIVO = 'efectivo',
  TARJETA = 'tarjeta',
  TRANSFERENCIA = 'transferencia',
  PUNTOS = 'puntos',
  FIADO = 'fiado',
}

export enum DeliveryStatus {
  NUEVO = 'nuevo',
  EN_COCINA = 'en_cocina',
  LISTO = 'listo',
  EN_CAMINO = 'en_camino',
  ENTREGADO = 'entregado',
  CANCELADO = 'cancelado',
}

export enum ReservacionStatus {
  PENDIENTE = 'pendiente',
  CONFIRMADA = 'confirmada',
  CANCELADA = 'cancelada',
  COMPLETADA = 'completada',
  NO_SHOW = 'no_show',
}

export enum OrdenCompraStatus {
  BORRADOR = 'borrador',
  ENVIADA = 'enviada',
  RECIBIDA = 'recibida',
  CANCELADA = 'cancelada',
}

export enum MovimientoInventarioTipo {
  ENTRADA = 'entrada',
  SALIDA_VENTA = 'salida_venta',
  AJUSTE_MERMA = 'ajuste_merma',
  AJUSTE_MANUAL = 'ajuste_manual',
}

// ─── ENTIDADES PRINCIPALES ───────────────────────────────────────

export interface Sucursal {
  id: string
  nombre: string
  direccion: string
  telefono: string
  activa: boolean
  creadaEn: string
}

export interface Usuario {
  id: string
  nombre: string
  usuario: string
  passwordHash: string
  rol: UserRole
  sucursalId: string
  activo: boolean
  intentosFallidos: number
  bloqueadoHasta?: string
  creadoEn: string
}

export interface Categoria {
  id: string
  nombre: string
  descripcion?: string
  orden: number
  activa: boolean
  icono?: string
}

export interface Ingrediente {
  id: string
  nombre: string
  unidad: string // kg, g, L, ml, pzas, etc.
  stockActual: number
  stockMinimo: number
  costoUnitario: number // precio por unidad
  sucursalId: string
  activo: boolean
  ultimaActualizacion: string
}

export interface Modificador {
  id: string
  nombre: string
  descripcion?: string
  precioExtra: number // 0 si no tiene costo adicional
}

export interface Platillo {
  id: string
  nombre: string
  descripcion: string
  precio: number
  categoriaId: string
  imagen?: string
  modificadoresIds: string[]
  activo: boolean
  disponible: boolean // puede desactivarse si hay ingredientes agotados
  tiempoPreparacion: number // minutos estimados
  costoCalculado?: number // calculado desde receta
  creadoEn: string
}

export interface RecetaIngrediente {
  ingredienteId: string
  cantidad: number
  unidad: string
}

export interface Receta {
  id: string
  platilloId: string
  ingredientes: RecetaIngrediente[]
  rendimiento: number // porciones que produce
  overheadPorcentaje: number // % para luz, gas, etc.
  costoTotal?: number // calculado
  creadoEn: string
}

export interface Mesa {
  id: string
  numero: number
  nombre?: string // ej: "Terraza 1"
  zona: string
  capacidad: number
  status: MesaStatus
  sucursalId: string
  activa: boolean
}

export interface ItemOrden {
  id: string
  platilloId: string
  platilloNombre: string
  precioUnitario: number
  cantidad: number
  modificadores: string[] // nombres de modificadores seleccionados
  notaEspecial?: string
  status: PlatilloStatus
  enviadoACocinaEn?: string
}

export interface Orden {
  id: string
  mesaId?: string // null para delivery
  mesaNumero?: number
  clienteId?: string
  meseroId: string
  sucursalId: string
  items: ItemOrden[]
  status: OrdenStatus
  subtotal: number
  descuento: number
  iva: number
  total: number
  propina: number
  metodoPago?: MetodoPago
  pagos: Pago[]
  rondas: number
  abiertaEn: string
  cobradaEn?: string
  notas?: string
}

export interface Pago {
  id: string
  ordenId: string
  monto: number
  metodo: MetodoPago
  referencia?: string // # autorización tarjeta
  realizadoEn: string
}

export interface PedidoDelivery {
  id: string
  numeroDelivery: string // ej: "#015"
  clienteId?: string
  clienteNombre: string
  clienteTelefono: string
  direccionEntrega: string
  referencias?: string
  items: ItemOrden[]
  status: DeliveryStatus
  repartidorId?: string
  subtotal: number
  costoEnvio: number
  total: number
  metodoPago: MetodoPago
  yaPago: boolean
  sucursalId: string
  creadoEn: string
  entregadoEn?: string
  notas?: string
}

export interface Cliente {
  id: string
  nombre: string
  telefono: string
  correo?: string
  rfc?: string
  direccion?: string
  puntos: number
  creditoHabilitado: boolean
  limiteCredito: number
  saldoCredito: number // cuánto debe actualmente
  notas?: string
  creadoEn: string
  ultimaVisita?: string
}

export interface MovimientoPuntos {
  id: string
  clienteId: string
  tipo: 'acumulo' | 'canje' | 'expiracion' | 'bienvenida'
  puntos: number // positivo = acumulo, negativo = canje
  ordenId?: string
  descripcion: string
  fecha: string
}

export interface Proveedor {
  id: string
  nombre: string
  contacto: string
  telefono: string
  correo?: string
  productos: string[] // nombres de productos que vende
  activo: boolean
  creadoEn: string
}

export interface OrdenCompraItem {
  ingredienteId: string
  ingredienteNombre: string
  cantidadSolicitada: number
  cantidadRecibida?: number
  precioUnitario: number
  unidad: string
}

export interface OrdenCompra {
  id: string
  numeroOrden: string // "OC-045"
  proveedorId: string
  sucursalId: string
  items: OrdenCompraItem[]
  status: OrdenCompraStatus
  total: number
  notas?: string
  creadaEn: string
  enviadaEn?: string
  recibidaEn?: string
}

export interface MovimientoInventario {
  id: string
  ingredienteId: string
  tipo: MovimientoInventarioTipo
  cantidad: number
  motivo?: string
  ordenId?: string
  ordenCompraId?: string
  usuarioId: string
  fecha: string
}

export interface Reservacion {
  id: string
  clienteNombre: string
  clienteTelefono: string
  fecha: string // "2025-03-22"
  hora: string // "19:00"
  personas: number
  mesaId?: string
  status: ReservacionStatus
  ocasion?: string
  notas?: string
  sucursalId: string
  creadaEn: string
}

export interface Empleado {
  id: string
  usuarioId: string
  nombre: string
  telefono: string
  correo?: string
  rol: UserRole
  sucursalId: string
  comisionPorcentaje?: number
  activo: boolean
  creadoEn: string
}

export interface ConfiguracionNegocio {
  id: string
  nombreNegocio: string
  logo?: string
  telefono: string
  direccion: string
  rfc: string
  regimenFiscal: string
  mensajeTicket?: string
  ivaIncluido: boolean // si los precios ya incluyen IVA
  ivaPorcentaje: number // 16 por defecto
  puntosXCadaDiez: number // puntos por cada $10 gastados
  valorPunto: number // $ valor de cada punto
  minimoCanjeoPuntos: number
  costoEnvioFijo: number
  tiempoEstimadoDelivery: number // minutos
}

// ─── TIPOS DE SESIÓN Y ESTADO ─────────────────────────────────────

export interface SesionActiva {
  usuarioId: string
  nombre: string
  rol: UserRole
  sucursalId: string
  sucursalNombre: string
  iniciadaEn: string
  expiraEn: string
}

export interface CorteturnoResumen {
  turnoId: string
  usuarioId: string
  sucursalId: string
  fechaInicio: string
  fechaCierre?: string
  totalVentas: number
  totalEfectivo: number
  totalTarjeta: number
  totalTransferencia: number
  totalPropinas: number
  totalTickets: number
}


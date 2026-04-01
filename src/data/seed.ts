import type {
  Categoria,
  Cliente,
  ConfiguracionNegocio,
  Empleado,
  Ingrediente,
  Mesa,
  Modificador,
  Orden,
  OrdenCompra,
  PedidoDelivery,
  Platillo,
  Proveedor,
  Receta,
  RecetaIngrediente,
  Reservacion,
  Sucursal,
  Usuario,
} from '@/types'
import {
  DeliveryStatus,
  MesaStatus,
  MetodoPago,
  OrdenCompraStatus,
  OrdenStatus,
  PlatilloStatus,
  ReservacionStatus,
  UserRole,
} from '@/types'

export const sucursales: Sucursal[] = [
  {
    id: 's1',
    nombre: 'Sucursal Centro',
    direccion: 'Av. Independencia 100, Centro',
    telefono: '229-555-0001',
    activa: true,
    creadaEn: '2025-01-01',
  },
  {
    id: 's2',
    nombre: 'Sucursal Norte',
    direccion: 'Blvd. Adolfo Ruiz Cortines 450',
    telefono: '229-555-0002',
    activa: true,
    creadaEn: '2025-01-01',
  },
]

export const usuarios: Usuario[] = [
  {
    id: 'u1',
    nombre: 'Admin General',
    usuario: 'admin',
    passwordHash: 'admin123',
    rol: UserRole.ADMIN,
    sucursalId: 's1',
    activo: true,
    intentosFallidos: 0,
    creadoEn: '2025-01-01',
  },
  {
    id: 'u2',
    nombre: 'Carlos Gerente',
    usuario: 'gerente1',
    passwordHash: 'gerente123',
    rol: UserRole.GERENTE,
    sucursalId: 's1',
    activo: true,
    intentosFallidos: 0,
    creadoEn: '2025-01-01',
  },
  {
    id: 'u3',
    nombre: 'María Cajero',
    usuario: 'cajero1',
    passwordHash: 'cajero123',
    rol: UserRole.CAJERO,
    sucursalId: 's1',
    activo: true,
    intentosFallidos: 0,
    creadoEn: '2025-01-01',
  },
  {
    id: 'u4',
    nombre: 'Juan Mesero',
    usuario: 'mesero1',
    passwordHash: 'mesero123',
    rol: UserRole.MESERO,
    sucursalId: 's1',
    activo: true,
    intentosFallidos: 0,
    creadoEn: '2025-01-01',
  },
  {
    id: 'u5',
    nombre: 'Pedro Cocinero',
    usuario: 'cocina1',
    passwordHash: 'cocina123',
    rol: UserRole.COCINERO,
    sucursalId: 's1',
    activo: true,
    intentosFallidos: 0,
    creadoEn: '2025-01-01',
  },
  {
    id: 'u6',
    nombre: 'Luis Repartidor',
    usuario: 'delivery1',
    passwordHash: 'delivery123',
    rol: UserRole.REPARTIDOR,
    sucursalId: 's1',
    activo: true,
    intentosFallidos: 0,
    creadoEn: '2025-01-01',
  },
  // Usuarios Sucursal Norte
  {
    id: 'u7',
    nombre: 'Roberto Gerente Norte',
    usuario: 'gerente2',
    passwordHash: 'gerente123',
    rol: UserRole.GERENTE,
    sucursalId: 's2',
    activo: true,
    intentosFallidos: 0,
    creadoEn: '2025-01-01',
  },
  {
    id: 'u8',
    nombre: 'Laura Cajero Norte',
    usuario: 'cajero2',
    passwordHash: 'cajero123',
    rol: UserRole.CAJERO,
    sucursalId: 's2',
    activo: true,
    intentosFallidos: 0,
    creadoEn: '2025-01-01',
  },
]

export const modificadores: Modificador[] = [
  { id: 'm1', nombre: 'Sin cebolla', precioExtra: 0 },
  { id: 'm2', nombre: 'Sin cilantro', precioExtra: 0 },
  { id: 'm3', nombre: 'Extra salsa verde', precioExtra: 0 },
  { id: 'm4', nombre: 'Extra salsa roja', precioExtra: 0 },
  { id: 'm5', nombre: 'Con todo', precioExtra: 0 },
  { id: 'm6', nombre: 'Sin hielo', precioExtra: 0 },
]

export const categorias: Categoria[] = [
  { id: 'c1', nombre: 'Entradas', descripcion: 'Botanas y sopas', orden: 1, activa: true, icono: '🥗' },
  { id: 'c2', nombre: 'Platos Fuertes', descripcion: 'Platillos principales', orden: 2, activa: true, icono: '🍽️' },
  { id: 'c3', nombre: 'Postres', descripcion: 'Dulces y postres', orden: 3, activa: true, icono: '🍮' },
  { id: 'c4', nombre: 'Bebidas', descripcion: 'Refrescos, aguas y más', orden: 4, activa: true, icono: '🥤' },
]

export const platillos: Platillo[] = [
  {
    id: 'p1',
    nombre: 'Tacos de Pastor',
    descripcion: 'Orden de 3 tacos con carne al pastor, cebolla, cilantro y salsa',
    precio: 90,
    categoriaId: 'c2',
    activo: true,
    disponible: true,
    tiempoPreparacion: 8,
    modificadoresIds: ['m1', 'm2', 'm3'],
    creadoEn: '2025-01-01',
  },
  {
    id: 'p2',
    nombre: 'Pozole Rojo',
    descripcion: 'Caldo de maíz con cerdo y chile rojo, acompañado de tostadas',
    precio: 95,
    categoriaId: 'c2',
    activo: true,
    disponible: true,
    tiempoPreparacion: 5,
    modificadoresIds: [],
    creadoEn: '2025-01-01',
  },
  {
    id: 'p3',
    nombre: 'Enchiladas Suizas',
    descripcion: '3 enchiladas de pollo con salsa verde y crema',
    precio: 110,
    categoriaId: 'c2',
    activo: true,
    disponible: true,
    tiempoPreparacion: 10,
    modificadoresIds: ['m4'],
    creadoEn: '2025-01-01',
  },
  {
    id: 'p4',
    nombre: 'Sopa Azteca',
    descripcion: 'Sopa de tortilla con chile pasilla, pollo y crema',
    precio: 65,
    categoriaId: 'c1',
    activo: true,
    disponible: true,
    tiempoPreparacion: 5,
    modificadoresIds: [],
    creadoEn: '2025-01-01',
  },
  {
    id: 'p5',
    nombre: 'Fajitas Mixtas',
    descripcion: 'Fajitas de res y pollo con pimientos y cebolla, arroz y frijoles',
    precio: 165,
    categoriaId: 'c2',
    activo: true,
    disponible: true,
    tiempoPreparacion: 15,
    modificadoresIds: ['m1'],
    creadoEn: '2025-01-01',
  },
  {
    id: 'p6',
    nombre: 'Agua de Jamaica',
    descripcion: 'Agua fresca de jamaica 500ml',
    precio: 25,
    categoriaId: 'c4',
    activo: true,
    disponible: true,
    tiempoPreparacion: 1,
    modificadoresIds: [],
    creadoEn: '2025-01-01',
  },
  {
    id: 'p7',
    nombre: 'Agua Mineral',
    descripcion: 'Agua mineral 600ml',
    precio: 30,
    categoriaId: 'c4',
    activo: true,
    disponible: true,
    tiempoPreparacion: 1,
    modificadoresIds: [],
    creadoEn: '2025-01-01',
  },
  {
    id: 'p8',
    nombre: 'Flan Napolitano',
    descripcion: 'Flan casero con cajeta y crema',
    precio: 55,
    categoriaId: 'c3',
    activo: true,
    disponible: true,
    tiempoPreparacion: 2,
    modificadoresIds: [],
    creadoEn: '2025-01-01',
  },
]

export const mesas: Mesa[] = [
  // Sucursal Centro
  { id: 'mesa1', numero: 1, zona: 'Interior', capacidad: 4, status: MesaStatus.DISPONIBLE, sucursalId: 's1', activa: true },
  { id: 'mesa2', numero: 2, zona: 'Interior', capacidad: 4, status: MesaStatus.OCUPADA, sucursalId: 's1', activa: true },
  { id: 'mesa3', numero: 3, zona: 'Interior', capacidad: 6, status: MesaStatus.DISPONIBLE, sucursalId: 's1', activa: true },
  { id: 'mesa4', numero: 4, zona: 'Interior', capacidad: 4, status: MesaStatus.CUENTA_PEDIDA, sucursalId: 's1', activa: true },
  { id: 'mesa5', numero: 5, zona: 'Interior', capacidad: 2, status: MesaStatus.DISPONIBLE, sucursalId: 's1', activa: true },
  { id: 'mesa6', numero: 6, zona: 'Terraza', capacidad: 4, status: MesaStatus.POR_LIMPIAR, sucursalId: 's1', activa: true },
  { id: 'mesa7', numero: 7, zona: 'Terraza', capacidad: 4, status: MesaStatus.DISPONIBLE, sucursalId: 's1', activa: true },
  { id: 'mesa8', numero: 8, zona: 'Terraza', capacidad: 6, status: MesaStatus.OCUPADA, sucursalId: 's1', activa: true },
  { id: 'mesa9', numero: 9, zona: 'Barra', capacidad: 2, status: MesaStatus.DISPONIBLE, sucursalId: 's1', activa: true },
  { id: 'mesa10', numero: 10, zona: 'Barra', capacidad: 2, status: MesaStatus.DISPONIBLE, sucursalId: 's1', activa: true },
  // Sucursal Norte
  { id: 'mesa11', numero: 1, zona: 'Interior', capacidad: 4, status: MesaStatus.DISPONIBLE, sucursalId: 's2', activa: true },
  { id: 'mesa12', numero: 2, zona: 'Interior', capacidad: 4, status: MesaStatus.DISPONIBLE, sucursalId: 's2', activa: true },
  { id: 'mesa13', numero: 3, zona: 'Interior', capacidad: 6, status: MesaStatus.DISPONIBLE, sucursalId: 's2', activa: true },
  { id: 'mesa14', numero: 4, zona: 'Terraza', capacidad: 4, status: MesaStatus.DISPONIBLE, sucursalId: 's2', activa: true },
  { id: 'mesa15', numero: 5, zona: 'Terraza', capacidad: 4, status: MesaStatus.DISPONIBLE, sucursalId: 's2', activa: true },
]

export const ingredientes: Ingrediente[] = [
  // Sucursal Centro
  { id: 'i1', nombre: 'Carne de cerdo', unidad: 'kg', stockActual: 8.5, stockMinimo: 5, costoUnitario: 120, sucursalId: 's1', activo: true, ultimaActualizacion: '2025-03-15' },
  { id: 'i2', nombre: 'Tortillas de maíz', unidad: 'pzas', stockActual: 350, stockMinimo: 150, costoUnitario: 0.8, sucursalId: 's1', activo: true, ultimaActualizacion: '2025-03-17' },
  { id: 'i3', nombre: 'Chile pastor', unidad: 'kg', stockActual: 2.1, stockMinimo: 1, costoUnitario: 85, sucursalId: 's1', activo: true, ultimaActualizacion: '2025-03-14' },
  { id: 'i4', nombre: 'Cebolla', unidad: 'kg', stockActual: 5.0, stockMinimo: 2, costoUnitario: 18, sucursalId: 's1', activo: true, ultimaActualizacion: '2025-03-17' },
  { id: 'i5', nombre: 'Cilantro', unidad: 'kg', stockActual: 0.8, stockMinimo: 0.5, costoUnitario: 25, sucursalId: 's1', activo: true, ultimaActualizacion: '2025-03-17' },
  { id: 'i6', nombre: 'Aceite vegetal', unidad: 'L', stockActual: 3.5, stockMinimo: 2, costoUnitario: 32, sucursalId: 's1', activo: true, ultimaActualizacion: '2025-03-10' },
  { id: 'i7', nombre: 'Pollo', unidad: 'kg', stockActual: 6.2, stockMinimo: 3, costoUnitario: 95, sucursalId: 's1', activo: true, ultimaActualizacion: '2025-03-16' },
  { id: 'i8', nombre: 'Maíz pozolero', unidad: 'kg', stockActual: 4.5, stockMinimo: 2, costoUnitario: 28, sucursalId: 's1', activo: true, ultimaActualizacion: '2025-03-15' },
  // Sucursal Norte
  { id: 'i9', nombre: 'Carne de cerdo', unidad: 'kg', stockActual: 7.0, stockMinimo: 5, costoUnitario: 120, sucursalId: 's2', activo: true, ultimaActualizacion: '2025-03-15' },
  { id: 'i10', nombre: 'Tortillas de maíz', unidad: 'pzas', stockActual: 280, stockMinimo: 150, costoUnitario: 0.8, sucursalId: 's2', activo: true, ultimaActualizacion: '2025-03-17' },
]

export const clientes: Cliente[] = [
  { id: 'cl1', nombre: 'Juan Pérez García', telefono: '229-555-1001', correo: 'juan@email.com', puntos: 320, creditoHabilitado: false, limiteCredito: 0, saldoCredito: 0, creadoEn: '2025-01-15', ultimaVisita: '2025-03-17' },
  { id: 'cl2', nombre: 'Ana Gómez López', telefono: '229-555-1002', correo: 'ana@email.com', puntos: 85, creditoHabilitado: true, limiteCredito: 500, saldoCredito: 350, creadoEn: '2025-02-01', ultimaVisita: '2025-03-14' },
  { id: 'cl3', nombre: 'Carlos Mendoza Ruiz', telefono: '229-555-1003', correo: 'carlos@empresa.com', rfc: 'MERC850312AB1', puntos: 1250, creditoHabilitado: true, limiteCredito: 2000, saldoCredito: 0, creadoEn: '2025-01-20', ultimaVisita: '2025-03-16' },
  { id: 'cl4', nombre: 'María Rodríguez', telefono: '229-555-1004', correo: 'maria@email.com', puntos: 450, creditoHabilitado: false, limiteCredito: 0, saldoCredito: 0, creadoEn: '2025-02-10', ultimaVisita: '2025-03-18' },
]

export const proveedores: Proveedor[] = [
  {
    id: 'prov1',
    nombre: 'Carnes Mexicanas SA',
    contacto: 'Roberto Martínez',
    telefono: '229-555-2001',
    correo: 'ventas@carnesmex.com',
    productos: ['Carne de cerdo', 'Pollo', 'Res'],
    activo: true,
    creadoEn: '2025-01-01',
  },
  {
    id: 'prov2',
    nombre: 'Tortillería El Maíz',
    contacto: 'Carmen López',
    telefono: '229-555-2002',
    correo: 'pedidos@tortilleria.com',
    productos: ['Tortillas de maíz', 'Tostadas'],
    activo: true,
    creadoEn: '2025-01-01',
  },
  {
    id: 'prov3',
    nombre: 'Verduras Frescas',
    contacto: 'José Hernández',
    telefono: '229-555-2003',
    productos: ['Cebolla', 'Cilantro', 'Chiles'],
    activo: true,
    creadoEn: '2025-01-01',
  },
]

export const recetas: Receta[] = [
  {
    id: 'rec1',
    platilloId: 'p1',
    ingredientes: [
      { ingredienteId: 'i1', cantidad: 0.15, unidad: 'kg' },
      { ingredienteId: 'i2', cantidad: 3, unidad: 'pzas' },
      { ingredienteId: 'i3', cantidad: 0.01, unidad: 'kg' },
      { ingredienteId: 'i4', cantidad: 0.02, unidad: 'kg' },
      { ingredienteId: 'i5', cantidad: 0.005, unidad: 'kg' },
      { ingredienteId: 'i6', cantidad: 0.005, unidad: 'L' },
    ],
    rendimiento: 1,
    overheadPorcentaje: 50,
    costoTotal: 23.25,
    creadoEn: '2025-01-01',
  },
  {
    id: 'rec2',
    platilloId: 'p2',
    ingredientes: [
      { ingredienteId: 'i1', cantidad: 0.2, unidad: 'kg' },
      { ingredienteId: 'i8', cantidad: 0.3, unidad: 'kg' },
    ],
    rendimiento: 1,
    overheadPorcentaje: 50,
    costoTotal: 28.2,
    creadoEn: '2025-01-01',
  },
]

export const empleados: Empleado[] = [
  { id: 'emp1', usuarioId: 'u2', nombre: 'Carlos Gerente', telefono: '229-555-0101', rol: UserRole.GERENTE, sucursalId: 's1', activo: true, creadoEn: '2025-01-01' },
  { id: 'emp2', usuarioId: 'u3', nombre: 'María Cajero', telefono: '229-555-0102', rol: UserRole.CAJERO, sucursalId: 's1', activo: true, creadoEn: '2025-01-01' },
  { id: 'emp3', usuarioId: 'u4', nombre: 'Juan Mesero', telefono: '229-555-0103', rol: UserRole.MESERO, sucursalId: 's1', activo: true, creadoEn: '2025-01-01' },
  { id: 'emp4', usuarioId: 'u5', nombre: 'Pedro Cocinero', telefono: '229-555-0104', rol: UserRole.COCINERO, sucursalId: 's1', activo: true, creadoEn: '2025-01-01' },
  { id: 'emp5', usuarioId: 'u6', nombre: 'Luis Repartidor', telefono: '229-555-0105', rol: UserRole.REPARTIDOR, sucursalId: 's1', activo: true, creadoEn: '2025-01-01' },
]

// Órdenes de ejemplo para simular trabajo
const hoy = new Date().toISOString().split('T')[0]
const ahora = new Date().toISOString()
const haceUnaHora = new Date(Date.now() - 60 * 60 * 1000).toISOString()
const haceDosHoras = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()

export const ordenesEjemplo: Orden[] = [
  {
    id: 'ord1',
    mesaId: 'mesa2',
    mesaNumero: 2,
    meseroId: 'u4',
    sucursalId: 's1',
    items: [
      {
        id: 'item1',
        platilloId: 'p1',
        platilloNombre: 'Tacos de Pastor',
        precioUnitario: 90,
        cantidad: 2,
        modificadores: ['Extra salsa verde'],
        status: PlatilloStatus.EN_PREPARACION,
        enviadoACocinaEn: haceUnaHora,
      },
      {
        id: 'item2',
        platilloId: 'p7',
        platilloNombre: 'Agua Mineral',
        precioUnitario: 30,
        cantidad: 2,
        modificadores: ['Sin hielo'],
        status: PlatilloStatus.ENTREGADO,
        enviadoACocinaEn: haceUnaHora,
      },
    ],
    status: OrdenStatus.EN_COCINA,
    subtotal: 240,
    descuento: 0,
    iva: 38.4,
    total: 278.4,
    propina: 0,
    pagos: [],
    rondas: 1,
    abiertaEn: haceUnaHora,
  },
  {
    id: 'ord2',
    mesaId: 'mesa4',
    mesaNumero: 4,
    clienteId: 'cl1',
    meseroId: 'u4',
    sucursalId: 's1',
    items: [
      {
        id: 'item3',
        platilloId: 'p2',
        platilloNombre: 'Pozole Rojo',
        precioUnitario: 95,
        cantidad: 1,
        modificadores: [],
        status: PlatilloStatus.ENTREGADO,
        enviadoACocinaEn: haceDosHoras,
      },
      {
        id: 'item4',
        platilloId: 'p6',
        platilloNombre: 'Agua de Jamaica',
        precioUnitario: 25,
        cantidad: 2,
        modificadores: [],
        status: PlatilloStatus.ENTREGADO,
        enviadoACocinaEn: haceDosHoras,
      },
    ],
    status: OrdenStatus.LISTA, // Lista = cuenta pedida
    subtotal: 145,
    descuento: 0,
    iva: 23.2,
    total: 168.2,
    propina: 0,
    pagos: [],
    rondas: 1,
    abiertaEn: haceDosHoras,
  },
  {
    id: 'ord3',
    mesaId: 'mesa8',
    mesaNumero: 8,
    meseroId: 'u4',
    sucursalId: 's1',
    items: [
      {
        id: 'item5',
        platilloId: 'p3',
        platilloNombre: 'Enchiladas Suizas',
        precioUnitario: 110,
        cantidad: 3,
        modificadores: [],
        status: PlatilloStatus.PENDIENTE,
      },
    ],
    status: OrdenStatus.ABIERTA,
    subtotal: 330,
    descuento: 0,
    iva: 52.8,
    total: 382.8,
    propina: 0,
    pagos: [],
    rondas: 0,
    abiertaEn: ahora,
  },
]

export const deliveriesEjemplo: PedidoDelivery[] = [
  {
    id: 'del1',
    numeroDelivery: '#001',
    clienteId: 'cl2',
    clienteNombre: 'Ana Gómez López',
    clienteTelefono: '229-555-1002',
    direccionEntrega: 'Calle Morelos 88, Col. Centro',
    items: [
      {
        id: 'delitem1',
        platilloId: 'p1',
        platilloNombre: 'Tacos de Pastor',
        precioUnitario: 90,
        cantidad: 2,
        modificadores: [],
        status: PlatilloStatus.EN_PREPARACION,
        enviadoACocinaEn: haceUnaHora,
      },
    ],
    status: DeliveryStatus.EN_COCINA,
    subtotal: 180,
    costoEnvio: 35,
    total: 215,
    metodoPago: MetodoPago.EFECTIVO,
    yaPago: false,
    sucursalId: 's1',
    creadoEn: haceUnaHora,
  },
]

export const reservacionesEjemplo: Reservacion[] = [
  {
    id: 'res1',
    clienteNombre: 'Carlos Mendoza Ruiz',
    clienteTelefono: '229-555-1003',
    fecha: hoy || '2025-03-17',
    hora: '20:00',
    personas: 4,
    mesaId: 'mesa3',
    status: ReservacionStatus.CONFIRMADA,
    sucursalId: 's1',
    creadaEn: '2025-03-15',
  },
  {
    id: 'res2',
    clienteNombre: 'María Rodríguez',
    clienteTelefono: '229-555-1004',
    fecha: hoy || '2025-03-17',
    hora: '19:30',
    personas: 2,
    status: ReservacionStatus.PENDIENTE,
    sucursalId: 's1',
    creadaEn: '2025-03-16',
  },
]

export const configuracion: ConfiguracionNegocio = {
  id: 'config1',
  nombreNegocio: 'Restaurante El Sabor',
  telefono: '229-555-0100',
  direccion: 'Av. Independencia 100, Centro, Veracruz, Ver.',
  rfc: 'ESA200101AB1',
  regimenFiscal: '601 - General de Ley Personas Morales',
  mensajeTicket: '¡Gracias por su visita! Vuelva pronto.',
  ivaIncluido: false,
  ivaPorcentaje: 16,
  puntosXCadaDiez: 1,
  valorPunto: 0.1,
  minimoCanjeoPuntos: 100,
  costoEnvioFijo: 35,
  tiempoEstimadoDelivery: 45,
}

/** Garantiza catálogo mínimo para login aunque `pos_initialized` sea true y falten solo sucursales/usuarios. */
export function ensureRestauranteLoginCatalog(): void {
  const read = <T,>(key: string): T[] => {
    try {
      const raw = localStorage.getItem(key)
      if (!raw) return []
      const p = JSON.parse(raw)
      return Array.isArray(p) ? p : []
    } catch {
      return []
    }
  }
  if (read<Sucursal>('pos_sucursales').length === 0) {
    localStorage.setItem('pos_sucursales', JSON.stringify(sucursales))
  }
  if (read<Usuario>('pos_usuarios').length === 0) {
    localStorage.setItem('pos_usuarios', JSON.stringify(usuarios))
  }
}

export function initializeData(): void {
  // Verificar si las sucursales existen, si no, inicializar
  const existingSucursales = localStorage.getItem('pos_sucursales')
  if (!existingSucursales || existingSucursales === '[]' || !localStorage.getItem('pos_initialized')) {
    // Datos base
    localStorage.setItem('pos_sucursales', JSON.stringify(sucursales))
    // eslint-disable-next-line no-console
    console.log('✅ Sucursales inicializadas:', sucursales.length)
    localStorage.setItem('pos_usuarios', JSON.stringify(usuarios))
    localStorage.setItem('pos_modificadores', JSON.stringify(modificadores))
    localStorage.setItem('pos_categorias', JSON.stringify(categorias))
    localStorage.setItem('pos_platillos', JSON.stringify(platillos))
    localStorage.setItem('pos_mesas', JSON.stringify(mesas))
    localStorage.setItem('pos_ingredientes', JSON.stringify(ingredientes))
    localStorage.setItem('pos_clientes', JSON.stringify(clientes))
    localStorage.setItem('pos_configuracion', JSON.stringify(configuracion))
    localStorage.setItem('pos_proveedores', JSON.stringify(proveedores))
    localStorage.setItem('pos_recetas', JSON.stringify(recetas))
    localStorage.setItem('pos_empleados', JSON.stringify(empleados))

    // Datos de ejemplo para simular trabajo
    localStorage.setItem('pos_ordenes', JSON.stringify(ordenesEjemplo))
    localStorage.setItem('pos_deliveries', JSON.stringify(deliveriesEjemplo))
    localStorage.setItem('pos_reservaciones', JSON.stringify(reservacionesEjemplo))
    localStorage.setItem('pos_compras', JSON.stringify([]))
    localStorage.setItem('pos_movimientos_inventario', JSON.stringify([]))
    localStorage.setItem('pos_movimientos_puntos', JSON.stringify([]))

    localStorage.setItem('pos_initialized', 'true')
    // eslint-disable-next-line no-console
    console.log('✅ Datos semilla inicializados correctamente con ejemplos de trabajo')
    // eslint-disable-next-line no-console
    console.log('✅ Sucursales disponibles:', sucursales.map((s) => s.nombre).join(', '))
  }
  ensureRestauranteLoginCatalog()
}

# POS Restaurante

Sistema de gestión de punto de venta para restaurantes con Vue 3, TypeScript, Pinia y Tailwind CSS.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables:
   
   **IMPORTANTE:** Debes crear FÍSICAMENTE los 4 archivos `.env` en la raíz del proyecto.
   
   The project uses different `.env` files for different environments:
   
   - **`.env`** - Default environment (used for local development)
   - **`.env.local`** - Local overrides (takes precedence over `.env`, optional)
   - **`.env.qa`** - QA environment configuration
   - **`.env.production`** - Production environment configuration
   
   Each file should contain:
   ```
   VITE_API_BASE=<api_url>
   VITE_APP_VERSION=<version>
   ```
   
   Example `.env` for local development:
   ```
   VITE_API_BASE=http://localhost:5000
   VITE_APP_VERSION=v1.0.0
   ```
   
   Example `.env.qa`:
   ```
   VITE_API_BASE=https://api-qa.pos-restaurante.com
   VITE_APP_VERSION=v1.0.0
   ```
   
   Example `.env.production`:
   ```
   VITE_API_BASE=https://api.pos-restaurante.com
   VITE_APP_VERSION=v1.0.0
   ```

## Development

### Run Development Server

To run the development server locally (uses `.env` and `.env.local`):

```bash
npm run serve
```

or

```bash
npm run dev
```

Both commands will:
- Load environment variables from `.env` and `.env.local`
- Start the Vite development server
- Make the application available at `http://localhost:5173`

**Note:** The development server always uses local environment files (`.env` and `.env.local`) regardless of the mode.

## Build for Production

The build process requires specifying an environment. You **must** provide the environment as an argument.

### Build for QA Environment

```bash
npm run build qa
```

This command will:
- Load environment variables from `.env.qa`
- Build the application for QA environment
- Use the API base URL configured in `.env.qa`
- Output files to the `dist/` directory

### Build for Production Environment

```bash
npm run build production
```

This command will:
- Load environment variables from `.env.production`
- Build the application for production environment
- Use the API base URL configured in `.env.production`
- Output files to the `dist/` directory

**Valid environments:**
- `qa` - For QA environment builds
- `production` - For production environment builds

**Note:** If `npm run build production` doesn't work in your npm version, you can use the `--` separator:
```bash
npm run build -- production
npm run build -- qa
```

## Type Checking

```bash
npm run type-check
```

## Preview Production Build

```bash
npm run preview
```

## Credenciales de Prueba

| Usuario | Contraseña | Rol | Sucursal |
|---------|------------|-----|----------|
| `admin` | `admin123` | Administrador | Centro |
| `gerente1` | `gerente123` | Gerente | Centro |
| `cajero1` | `cajero123` | Cajero | Centro |
| `mesero1` | `mesero123` | Mesero | Centro |
| `cocina1` | `cocina123` | Cocinero | Centro |
| `delivery1` | `delivery123` | Repartidor | Centro |

## Características

- ✅ Sistema completo de POS para restaurantes
- ✅ Gestión de mesas, comandas, cocina (KDS)
- ✅ Módulo de cobro y facturación
- ✅ Delivery y reservaciones
- ✅ Inventario y compras
- ✅ Clientes y programa de lealtad
- ✅ Reportes y configuración
- ✅ Almacenamiento en LocalStorage (preparado para API REST)
- ✅ Sistema de variables de entorno por ambiente
- ✅ Componente VersionInfo visible en toda la aplicación

## Tecnologías

- Vue 3.5+ (Composition API)
- TypeScript
- Pinia (State Management)
- Vue Router 4
- Tailwind CSS 3.4+
- Vite 7+
- vue-toastification
- date-fns
- Chart.js + vue-chartjs

## Estructura del Proyecto

```
pos-restaurante/
├── src/
│   ├── components/     # Componentes reutilizables
│   ├── views/         # Vistas/páginas
│   ├── stores/        # Stores de Pinia
│   ├── router/        # Configuración de rutas
│   ├── types/         # Tipos TypeScript
│   ├── utils/         # Utilidades (env.ts, formatters, permissions)
│   ├── data/          # Datos semilla
│   └── assets/        # Recursos estáticos
├── .env               # Variables de entorno (desarrollo)
├── .env.local         # Overrides locales (opcional)
├── .env.qa            # Variables QA
├── .env.production    # Variables producción
├── build.js           # Script de build
└── package.json
```

## VersionInfo Component

El componente `VersionInfo` muestra la versión y el ambiente en toda la aplicación:
- Visible en el **Header** (todas las páginas)
- Visible en la **página de Login**
- Badges responsive con colores según ambiente:
  - **LOCAL**: Verde
  - **QA**: Naranja
  - **PRODUCTION**: Rojo

## 📄 Licencia

Este proyecto está bajo la licencia MIT.

Copyright (c) 2026 Ing. Alexis Salvador Herrera Garcia, DTM

Se concede permiso, de forma gratuita, a cualquier persona que obtenga una copia
de este software y archivos de documentación asociados, para usar, copiar, modificar,
fusionar, publicar, distribuir, sublicenciar y/o vender copias del software, y para
permitir a las personas a quienes se les proporcione el software hacer lo mismo,
sujeto a las siguientes condiciones:

El aviso de copyright anterior y este aviso de permiso se incluirán en todas
las copias o partes sustanciales del software.

EL SOFTWARE SE PROPORCIONA "TAL CUAL", SIN GARANTÍA DE NINGÚN TIPO.

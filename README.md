# Maison Privé — Panel de Administración

Panel de administración (CMS + Inventario) para el e-commerce de perfumería de alta gama.
Construido con **React + Vite + Tailwind CSS + Supabase**.

## Alcance de este entregable

- ✅ Autenticación de administrador (Supabase Auth)
- ✅ CMS de marca: nombre de la tienda, logo, colores, contacto
- ✅ Gestión de países (activar/desactivar/crear presencia internacional)
- ✅ CRUD del cintillo (Hero Slider) con asignación de producto
- ✅ CRUD de catálogo de productos (marca, ml, familias olfativas, pirámide de notas)
- ✅ Inventario y stock por país, con **registro auditado** de entradas/salidas/ajustes vía función RPC transaccional
- ✅ Configuración de Meta Pixel ID y redes sociales (Facebook, Instagram, TikTok, X/Twitter, YouTube, LinkedIn)
- ⏳ Pendiente para una siguiente entrega: Dashboard de analíticas, gestión de leads, integración de Meta CAPI (server-side), y el storefront público conectado a esta misma base de datos (que consumirá el Meta Pixel ID y las redes sociales ya configurados aquí)

## 1. Configurar Supabase

### Si es tu primera instalación
1. Crea un proyecto en [supabase.com](https://supabase.com).
2. Ve a **SQL Editor** y ejecuta el contenido completo de `supabase/schema.sql`.
   Esto crea las tablas, las políticas de Row Level Security y la función `register_stock_movement`.
3. Ve a **Storage** y crea 3 buckets **públicos**:
   - `brand-assets` (logo de la tienda)
   - `product-images` (fotos de productos)
   - `banner-images` (imágenes del cintillo)
4. Ve a **Authentication > Users** y crea manualmente tu primer usuario administrador (o habilita el registro temporalmente). El trigger `handle_new_user` le creará automáticamente su fila en `profiles`.

### Si ya tenías este proyecto funcionando (Supabase ya configurado)
Solo necesitas ejecutar la migración nueva en el **SQL Editor**:
```
supabase/migration_meta_ads_social.sql
```
Esto agrega las columnas `meta_pixel_id`, `facebook_url`, `tiktok_url`, `twitter_url`,
`youtube_url` y `linkedin_url` a la tabla `store_config` sin afectar tus datos existentes.
No necesitas volver a correr `schema.sql`.

## 2. Configurar el proyecto localmente

```bash
npm install
cp .env.example .env
```

Edita `.env` con los datos de **Project Settings → API** de tu proyecto Supabase:

```
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key-publica
```

## 3. Ejecutar en desarrollo

```bash
npm run dev
```

Abre `http://localhost:5173`, inicia sesión con el usuario administrador que creaste, y empieza a configurar tu tienda.

## 4. Desplegar

```bash
npm run build
```

Sube la carpeta `dist/` a Netlify o Vercel, o conecta el repositorio directamente para despliegue continuo. Recuerda configurar las mismas variables de entorno (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) en el panel de tu proveedor de hosting.

## Estructura del proyecto

```
src/
├── app/
│   ├── providers/AuthProvider.jsx   # Sesión y perfil del admin
│   └── ProtectedRoute.jsx           # Protección de /admin/*
├── components/ui/                   # Button, Input, Modal, Badge (design system)
├── features/admin/
│   ├── auth/LoginPage.jsx
│   ├── AdminLayout.jsx              # Sidebar + navegación
│   ├── branding/BrandingSettings.jsx
│   ├── countries/CountriesManager.jsx
│   ├── banners/BannerManager.jsx
│   └── inventory/
│       ├── ProductList.jsx
│       ├── ProductForm.jsx
│       ├── StockPage.jsx
│       ├── StockMovementForm.jsx
│       └── StockMovementHistory.jsx
└── lib/supabaseClient.js
```

## Nota importante sobre el stock

**Nunca** modifiques `inventory.stock_actual` con un `update` directo desde el frontend.
Todo movimiento debe pasar por `supabase.rpc('register_stock_movement', {...})`, que:

1. Actualiza el stock de forma segura (valida que no quede negativo).
2. Inserta automáticamente el registro correspondiente en `stock_movements` para mantener la auditoría completa.

Esto es lo que ya hace `StockMovementForm.jsx`.

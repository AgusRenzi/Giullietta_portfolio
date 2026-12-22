# Giulietta

Web de catálogo para Giulietta, una marca de carteras de diseño propio. Mostrás los modelos, elegís uno y consultás por WhatsApp con el mensaje ya escrito. Incluye una API y un panel para administrar el catálogo.

> Esta es una versión de portfolio: los precios son inventados y no hay claves ni datos de contacto reales.

## Qué hace

**La web**
- Home, colección con filtro por categoría y orden, y ficha de producto con galería de fotos.
- En el celular, la colección pasa de grilla a carruseles por categoría.
- Botón de WhatsApp que arma el mensaje con el modelo y, desde la ficha, el color elegido.

**El panel (`#/admin`)**
- Alta, edición y baja de carteras; también se pueden ocultar sin borrarlas.
- Carga de fotos arrastrando: se achican y se pasan a WebP en el navegador antes de subirlas.
- Precio de oferta, stock, etiquetas y categorías.

**La API**
- Listado paginado con filtros, búsqueda y orden.
- Validación de datos con Zod y errores con un formato único.
- Rutas de administración protegidas con una clave y un límite de intentos fallidos.

## Stack

| Parte | Tecnologías |
| --- | --- |
| Front | React 19, TypeScript, Vite, TanStack Query, CSS propio |
| Back | Node, Express 5, TypeScript, Zod, Prisma 7 |
| Datos | PostgreSQL y Storage en Supabase |
| Deploy | Vercel |

## Qué mirar primero

- [`back/src/controllers/carteras.controller.ts`](back/src/controllers/carteras.controller.ts): filtros, paginado, slugs únicos y validación de ofertas.
- [`back/src/middlewares/require-admin.ts`](back/src/middlewares/require-admin.ts): control de la clave y freno a los intentos en serie.
- [`back/src/schemas/cartera.schema.ts`](back/src/schemas/cartera.schema.ts): reglas de validación.
- [`front/src/lib/api.ts`](front/src/lib/api.ts): cliente de la API, con un modo de prueba sin backend.
- [`front/src/components/admin/Fotos.tsx`](front/src/components/admin/Fotos.tsx): compresión, carga y orden de las fotos.
- [`front/src/components/home/Encabezado.tsx`](front/src/components/home/Encabezado.tsx): menú accesible, con manejo del foco y del teclado.

## Cómo correrlo

Necesitás Node 20.19 o más nuevo (o 22.12 o más nuevo).

### Solo el front, con datos de ejemplo

```bash
cd front
npm install
cp .env.example .env.local
npm run dev
```

Abrí `http://localhost:5173`. No hace falta base de datos: en este modo el panel (`http://localhost:5173/#/admin`) acepta cualquier clave y guarda los cambios solo en tu navegador.

### Con la API

Necesitás una base PostgreSQL; el proyecto está pensado para Supabase. Los pasos y los endpoints están en [`back/README.md`](back/README.md).

## Autor

Agustín Renzi · [GitHub](https://github.com/AgusRenzi)

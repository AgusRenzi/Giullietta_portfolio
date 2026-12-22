# Giulietta — API

API REST para la landing de Giulietta: sirve el catálogo de carteras que el front muestra en grilla.

**Stack:** Node + Express 5 + TypeScript · Zod (validaciones) · Prisma 7 · Supabase (PostgreSQL) · Vercel.

## Puesta en marcha

1. Creá un proyecto en [Supabase](https://supabase.com) y copiá las dos cadenas de conexión desde *Project Settings → Database → Connect*.
2. Copiá `.env.example` a `.env` y completá `DATABASE_URL` (puerto 6543), `DIRECT_URL` (puerto 5432) y `ADMIN_API_KEY` (la clave para entrar al panel).
3. Para subir fotos desde el panel: en Supabase → *Storage* creá un bucket **público** llamado `carteras` y completá `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` (*Project Settings → API*). La service role solo va en el backend.
4. Instalá, creá las tablas y cargá el catálogo de ejemplo:

```bash
npm install
npm run db:deploy    # aplica prisma/migrations
npm run db:seed      # no pisa lo que ya se editó en el panel
npm run dev          # http://localhost:3000/api
```

En el front, poné `VITE_API_MOCK=false` en `front/.env.local` y entrá a `http://localhost:5173/#/admin` con la `ADMIN_API_KEY`.

5. **Importante (Supabase):** Supabase expone el esquema `public` por su API REST con la *anon key*. Como esta API se conecta directo a Postgres, cerrá ese acceso activando RLS en el *SQL Editor*:

```sql
alter table carteras   enable row level security;
alter table categorias enable row level security;
```

## Endpoints

### Públicos (los usa la landing)

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/api/health` | Estado de la API |
| GET | `/api/carteras` | Listado paginado para la grilla |
| GET | `/api/carteras/:slug` | Detalle de una cartera |
| GET | `/api/categorias` | Categorías con cantidad de carteras activas |

Query params de `GET /api/carteras` (todos opcionales):

| Param | Ejemplo | Default |
| --- | --- | --- |
| `page` | `2` | `1` |
| `limit` | `12` (máx. 48) | `12` |
| `categoria` | `bandoleras` (slug) | — |
| `destacada` | `true` / `false` | — |
| `q` | `cuero` (busca en nombre y descripción) | — |
| `orden` | `recientes`, `precio_asc`, `precio_desc`, `nombre` | `recientes` |

Respuesta:

```json
{
  "data": [
    {
      "id": "cm…",
      "nombre": "Cuore Rosa Viejo",
      "slug": "cuore-rosa-viejo",
      "precio": null,
      "precioOferta": null,
      "imagenUrl": "/img/carteras/cuore-rosa-viejo/1.webp",
      "colores": ["Rosa viejo"],
      "destacada": true,
      "etiqueta": null,
      "stock": null,
      "categoria": { "nombre": "Riñoneras", "slug": "rinoneras" }
    }
  ],
  "meta": { "page": 1, "limit": 12, "total": 6, "totalPages": 1 }
}
```

Los precios son enteros en pesos (sin centavos); `null` = "Consultar precio". `stock: null` = no se muestra. `etiqueta`: `nuevo`, `mas-vendido` o `null`. El detalle (`/carteras/:slug`) suma `descripcion`, `material`, `medidas` e `imagenes` (la primera es la principal). Las lecturas públicas se cachean 60 s en la CDN de Vercel, así que un cambio puede tardar hasta un minuto en verse.

### Administración (header `x-api-key: <ADMIN_API_KEY>`)

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/api/admin/carteras` | Todas, también las ocultas (sin caché) |
| POST | `/api/carteras` | Crear cartera (el slug se arma solo con el nombre) |
| PATCH | `/api/carteras/:id` | Editar (solo los campos enviados; el slug no cambia al renombrar) |
| DELETE | `/api/carteras/:id` | Eliminar |
| POST | `/api/categorias` | Crear categoría `{ "nombre": "Totes" }` |
| POST | `/api/imagenes` | Subir una foto (cuerpo crudo `image/webp`, `jpeg` o `png`, máx. 4 MB) → `{ data: { url } }` |

Todo esto lo usa el panel del front en `#/admin`.

Para ocultar una cartera sin borrarla: `PATCH` con `{ "activa": false }`.

### Errores

Todas las respuestas de error tienen la forma `{ "error": "mensaje" }`. Las de validación (400) agregan `detalles` con los errores por campo, para mostrarlos en el front.

## Deploy en Vercel

1. Importá el repo en Vercel con **Root Directory** = `back`.
2. Cargá las variables de entorno: `DATABASE_URL`, `DIRECT_URL`, `CORS_ORIGIN` (el dominio del front), `ADMIN_API_KEY`, `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`.
3. El build (`vercel-build`) genera el cliente de Prisma y aplica las migraciones pendientes con `prisma migrate deploy`.

## Estructura

```
api/index.ts            entrada para Vercel
prisma/schema.prisma    modelos Cartera y Categoria
prisma/seed.ts          datos de ejemplo
src/app.ts              app de Express (middlewares y rutas)
src/server.ts           servidor local
src/config/env.ts       variables de entorno validadas con Zod
src/schemas/            esquemas Zod de query, params y body
src/controllers/        lógica de cada endpoint
src/middlewares/        errores, caché y auth de admin
```

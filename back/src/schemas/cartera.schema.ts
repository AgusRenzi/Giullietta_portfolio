import { z } from 'zod';

const slug = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'El slug solo admite minúsculas, números y guiones');

export const slugParams = z.object({ slug });
export const idParams = z.object({ id: z.string().min(1) });

export const listarCarterasQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
  categoria: slug.optional(),
  destacada: z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .optional(),
  q: z.string().trim().min(1).max(100).optional(),
  orden: z.enum(['recientes', 'precio_asc', 'precio_desc', 'nombre']).default('recientes'),
});

// Una imagen es una URL (las que sube el panel, en Supabase Storage) o una ruta del front (/img/...).
const imagen = z
  .string()
  .trim()
  .max(500)
  .refine((v) => /^https:\/\//.test(v) || /^\/[\w\-./]+$/.test(v), 'Tiene que ser una URL https o una ruta que empiece con /');

const textoOpcional = (max: number) => z.string().trim().max(max).nullish().transform((v) => v || null);

// Sin .default(): los valores por defecto los pone la base, así un PATCH no pisa campos omitidos.
const carteraBase = z.object({
  nombre: z.string().trim().min(2, 'Poné un nombre de al menos 2 letras').max(120),
  // Opcional: si no viene, se arma con el nombre.
  slug: slug.optional(),
  descripcion: textoOpcional(2000),
  precio: z.number().int().positive('El precio tiene que ser mayor a 0').nullish(),
  precioOferta: z.number().int().positive('El precio de oferta tiene que ser mayor a 0').nullish(),
  // La primera es la principal.
  imagenes: z.array(imagen).max(12, 'Máximo 12 imágenes').optional(),
  colores: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  material: textoOpcional(80),
  medidas: textoOpcional(80),
  etiqueta: z.enum(['nuevo', 'mas-vendido']).nullish(),
  stock: z.number().int().min(0).nullish(),
  destacada: z.boolean().optional(),
  activa: z.boolean().optional(),
  categoriaId: z.string().min(1).nullish(),
});

type Precios = { precio?: number | null; precioOferta?: number | null };

const ofertaValida = (data: Precios) =>
  data.precioOferta == null || (data.precio != null && data.precioOferta < data.precio);

const ofertaError = {
  message: 'El precio de oferta tiene que ser menor que el precio (y necesita un precio cargado)',
  path: ['precioOferta'],
};

export const crearCarteraBody = carteraBase.refine(ofertaValida, ofertaError);

// En un PATCH los precios se validan contra lo guardado, en el controlador.
export const actualizarCarteraBody = carteraBase
  .partial()
  .refine((data) => Object.keys(data).length > 0, { message: 'No hay campos para actualizar' });

export const crearCategoriaBody = z.object({
  nombre: z.string().trim().min(2, 'Poné un nombre de al menos 2 letras').max(60),
});

import * as mock from '../data/mock';

export type Orden = 'recientes' | 'precio_asc' | 'precio_desc' | 'nombre';
export type Etiqueta = 'nuevo' | 'mas-vendido';

// Lo que llega en el listado (tarjetas).
export interface Cartera {
  id: string;
  nombre: string;
  slug: string;
  // null: "Consultar precio".
  precio: number | null;
  precioOferta: number | null;
  imagenUrl: string;
  colores: string[];
  destacada: boolean;
  etiqueta: Etiqueta | null;
  // null: no se muestra el stock.
  stock: number | null;
  categoria: { nombre: string; slug: string } | null;
}

// Ficha completa (GET /carteras/:slug).
export interface CarteraDetalle extends Cartera {
  descripcion: string | null;
  material: string | null;
  medidas: string | null;
  imagenes: string[];
}

// Panel: todas, también las ocultas.
export interface CarteraAdmin extends CarteraDetalle {
  activa: boolean;
  categoriaId: string | null;
  categoria: { id: string; nombre: string; slug: string } | null;
}

// Lo que manda el formulario del panel.
export interface DatosCartera {
  nombre: string;
  categoriaId: string | null;
  precio: number | null;
  precioOferta: number | null;
  descripcion: string | null;
  material: string | null;
  medidas: string | null;
  colores: string[];
  imagenes: string[];
  etiqueta: Etiqueta | null;
  stock: number | null;
  destacada: boolean;
  activa: boolean;
}

export interface Categoria {
  id: string;
  nombre: string;
  slug: string;
  cantidad: number;
}

export interface Pagina<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export interface FiltrosCarteras {
  page: number;
  limit: number;
  categoria?: string;
  orden: Orden;
}

// Error con el mensaje del backend ({ error, detalles }) para mostrarlo tal cual en el panel.
export class ErrorApi extends Error {
  readonly status: number;
  readonly campos: Record<string, string[]>;

  constructor(status: number, message: string, campos: Record<string, string[]> = {}) {
    super(message);
    this.name = 'ErrorApi';
    this.status = status;
    this.campos = campos;
  }
}

const BASE = import.meta.env.VITE_API_URL ?? '';
export const USAR_MOCK = import.meta.env.VITE_API_MOCK === 'true';

async function pedir<T>(ruta: string, init?: RequestInit): Promise<T> {
  const respuesta = await fetch(`${BASE}/api${ruta}`, init);
  if (respuesta.status === 204) return undefined as T;
  const cuerpo = await respuesta.json().catch(() => null);
  if (!respuesta.ok) {
    const campos = cuerpo?.detalles?.fieldErrors ?? {};
    throw new ErrorApi(respuesta.status, cuerpo?.error ?? `La API respondió ${respuesta.status}`, campos);
  }
  return cuerpo as T;
}

/* Público ------------------------------------------------------------ */

export function listarCarteras(filtros: FiltrosCarteras): Promise<Pagina<Cartera>> {
  if (USAR_MOCK) return mock.listarCarteras(filtros);

  const params = new URLSearchParams({
    page: String(filtros.page),
    limit: String(filtros.limit),
    orden: filtros.orden,
  });
  if (filtros.categoria) params.set('categoria', filtros.categoria);
  return pedir(`/carteras?${params}`);
}

export async function obtenerCartera(slug: string): Promise<CarteraDetalle | null> {
  if (USAR_MOCK) return mock.obtenerCartera(slug);
  try {
    const { data } = await pedir<{ data: CarteraDetalle }>(`/carteras/${encodeURIComponent(slug)}`);
    return data;
  } catch (error) {
    if (error instanceof ErrorApi && error.status === 404) return null;
    throw error;
  }
}

export async function listarCategorias(): Promise<Categoria[]> {
  if (USAR_MOCK) return mock.listarCategorias();
  const { data } = await pedir<{ data: Categoria[] }>('/categorias');
  return data;
}

/* Panel (header x-api-key) ------------------------------------------ */

const conClave = (clave: string, extra: Record<string, string> = {}) => ({ 'x-api-key': clave, ...extra });
const json = (clave: string, method: string, cuerpo: unknown): RequestInit => ({
  method,
  headers: conClave(clave, { 'Content-Type': 'application/json' }),
  body: JSON.stringify(cuerpo),
});

export async function adminListarCarteras(clave: string): Promise<CarteraAdmin[]> {
  if (USAR_MOCK) return mock.adminListarCarteras();
  const { data } = await pedir<{ data: CarteraAdmin[] }>('/admin/carteras', { headers: conClave(clave), cache: 'no-store' });
  return data;
}

export async function adminCrearCartera(clave: string, datos: DatosCartera): Promise<void> {
  if (USAR_MOCK) return mock.adminGuardarCartera(null, datos);
  await pedir('/carteras', json(clave, 'POST', datos));
}

export async function adminActualizarCartera(clave: string, id: string, datos: Partial<DatosCartera>): Promise<void> {
  if (USAR_MOCK) return mock.adminGuardarCartera(id, datos);
  await pedir(`/carteras/${id}`, json(clave, 'PATCH', datos));
}

export async function adminEliminarCartera(clave: string, id: string): Promise<void> {
  if (USAR_MOCK) return mock.adminEliminarCartera(id);
  await pedir(`/carteras/${id}`, { method: 'DELETE', headers: conClave(clave) });
}

export async function adminCrearCategoria(clave: string, nombre: string): Promise<Categoria> {
  if (USAR_MOCK) return mock.adminCrearCategoria(nombre);
  const { data } = await pedir<{ data: Categoria }>('/categorias', json(clave, 'POST', { nombre }));
  return data;
}

// La foto ya viene achicada y en webp desde el panel. Devuelve la URL pública.
export async function adminSubirImagen(clave: string, foto: Blob): Promise<string> {
  if (USAR_MOCK) return mock.adminSubirImagen(foto);
  const { data } = await pedir<{ data: { url: string } }>('/imagenes', {
    method: 'POST',
    headers: conClave(clave, { 'Content-Type': foto.type }),
    body: foto,
  });
  return data.url;
}

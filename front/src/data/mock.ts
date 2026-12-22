import type { Cartera, CarteraAdmin, CarteraDetalle, Categoria, DatosCartera, FiltrosCarteras, Pagina } from '../lib/api';

// Modo sin backend (VITE_API_MOCK=true): mismo catálogo de ejemplo que el seed del backend (precios inventados).
// Lo que se cambia desde el panel se guarda en este navegador (localStorage), así se puede probar todo sin base.

const CLAVE = 'giulietta-mock-v3';

interface Base {
  categorias: { id: string; nombre: string; slug: string }[];
  carteras: CarteraAdmin[];
}

const CATEGORIAS = [
  { id: 'c1', nombre: 'Bandoleras', slug: 'bandoleras' },
  { id: 'c2', nombre: 'Riñoneras', slug: 'rinoneras' },
  { id: 'c3', nombre: 'Mochilas', slug: 'mochilas' },
  { id: 'c4', nombre: 'Clutches', slug: 'clutches' },
  { id: 'c5', nombre: 'Billeteras', slug: 'billeteras' },
];

// [nombre, slug, categoría, color, precio, cantidad de fotos, destacada]
const MODELOS: [string, string, string, string, number, number, boolean?][] = [
  ['Alta Negra', 'alta-negra', 'bandoleras', 'Negro', 30000, 2],
  ['Alta Nude', 'alta-nude', 'bandoleras', 'Nude', 30000, 3, true],
  ['Ampia Negra', 'ampia-negra', 'bandoleras', 'Negro', 52000, 3],
  ['Doppia Negra placa crema', 'doppia-negra-placa-crema', 'bandoleras', 'Negro', 47000, 4, true],
  ['Doppia Negra placa negra', 'doppia-negra-placa-negra', 'bandoleras', 'Negro', 47000, 3],
  ['Notte Brillosa', 'notte-brillosa', 'bandoleras', 'Negro brilloso', 30000, 3],
  ['Notte Negra', 'notte-negra', 'bandoleras', 'Negro', 30000, 7, true],
  ['Cuore Rosa Viejo', 'cuore-rosa-viejo', 'rinoneras', 'Rosa viejo', 30000, 2, true],
  ['Tasca Negra', 'tasca-negra', 'rinoneras', 'Negro', 34000, 4],
  ['Tasca Nude', 'tasca-nude', 'rinoneras', 'Nude', 34000, 4, true],
  ['Fiore Nude', 'fiore-nude', 'mochilas', 'Nude', 56000, 3],
  ['Viaggio Negra placa crema', 'viaggio-negra-placa-crema', 'mochilas', 'Negro', 56000, 4, true],
  ['Viaggio Negra placa negra', 'viaggio-negra-placa-negra', 'mochilas', 'Negro', 56000, 3],
  ['Velluto Negra', 'velluto-negra', 'clutches', 'Negro', 21000, 5],
  ['Moneta Negra', 'moneta-negra', 'billeteras', 'Negro', 30000, 3],
  ['Moneta Negra brillosa', 'moneta-negra-brillosa', 'billeteras', 'Negro brilloso', 30000, 3],
  ['Moneta Negra con escamas', 'moneta-negra-con-escamas', 'billeteras', 'Negro', 30000, 3],
  ['Moneta Nude', 'moneta-nude', 'billeteras', 'Nude', 30000, 1],
];

function inicial(): Base {
  const carteras = MODELOS.map(([nombre, slug, cat, color, precio, fotos, destacada = false], i): CarteraAdmin => {
    const categoria = CATEGORIAS.find((c) => c.slug === cat)!;
    const imagenes = Array.from({ length: fotos }, (_, n) => `/img/carteras/${slug}/${n + 1}.webp`);
    return {
      id: `m${i + 1}`,
      nombre,
      slug,
      precio,
      precioOferta: null,
      imagenUrl: imagenes[0],
      imagenes,
      colores: [color],
      destacada,
      etiqueta: null,
      stock: null,
      descripcion: null,
      material: null,
      medidas: null,
      activa: true,
      categoriaId: categoria.id,
      categoria,
    };
  });
  return { categorias: CATEGORIAS, carteras };
}

function leer(): Base {
  try {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado) return JSON.parse(guardado) as Base;
  } catch {
    // Sin localStorage (o JSON roto): se arranca del catálogo inicial.
  }
  return inicial();
}

function guardar(base: Base) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(base));
  } catch {
    throw new Error('El navegador no tiene más lugar para fotos de prueba. Con el backend real no pasa.');
  }
}

const esperar = () => new Promise((resolver) => setTimeout(resolver, 250));

const aSlug = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

const aTarjeta = ({ id, nombre, slug, precio, precioOferta, imagenUrl, colores, destacada, etiqueta, stock, categoria }: CarteraAdmin): Cartera => ({
  id,
  nombre,
  slug,
  precio,
  precioOferta,
  imagenUrl,
  colores,
  destacada,
  etiqueta,
  stock,
  categoria: categoria && { nombre: categoria.nombre, slug: categoria.slug },
});

// Sin precio, al final (igual que el backend).
const porPrecio = (sentido: 1 | -1) => (a: Cartera, b: Cartera) => {
  if (a.precio == null) return b.precio == null ? 0 : 1;
  if (b.precio == null) return -1;
  return (a.precio - b.precio) * sentido;
};

const ORDEN = {
  recientes: (a: Cartera, b: Cartera) => Number(b.destacada) - Number(a.destacada),
  precio_asc: porPrecio(1),
  precio_desc: porPrecio(-1),
  nombre: (a: Cartera, b: Cartera) => a.nombre.localeCompare(b.nombre),
};

export async function listarCarteras({ page, limit, categoria, orden }: FiltrosCarteras): Promise<Pagina<Cartera>> {
  await esperar();
  const filtradas = leer()
    .carteras.filter((c) => c.activa && (!categoria || c.categoria?.slug === categoria))
    .map(aTarjeta)
    .sort(ORDEN[orden]);
  return {
    data: filtradas.slice((page - 1) * limit, page * limit),
    meta: { page, limit, total: filtradas.length, totalPages: Math.ceil(filtradas.length / limit) },
  };
}

export async function obtenerCartera(slug: string): Promise<CarteraDetalle | null> {
  await esperar();
  return leer().carteras.find((c) => c.slug === slug && c.activa) ?? null;
}

export async function listarCategorias(): Promise<Categoria[]> {
  await esperar();
  const { categorias, carteras } = leer();
  return [...categorias]
    .sort((a, b) => a.nombre.localeCompare(b.nombre))
    .map((c) => ({ ...c, cantidad: carteras.filter((x) => x.activa && x.categoriaId === c.id).length }));
}

export async function adminListarCarteras(): Promise<CarteraAdmin[]> {
  await esperar();
  return [...leer().carteras].reverse();
}

export async function adminGuardarCartera(id: string | null, datos: Partial<DatosCartera>): Promise<void> {
  await esperar();
  const base = leer();
  const actual = id ? base.carteras.find((c) => c.id === id) : undefined;
  if (id && !actual) throw new Error('Cartera no encontrada');

  const categoriaId = datos.categoriaId === undefined ? (actual?.categoriaId ?? null) : datos.categoriaId;
  const categoria = base.categorias.find((c) => c.id === categoriaId) ?? null;
  const imagenes = datos.imagenes ?? actual?.imagenes ?? [];

  let slug = actual?.slug;
  if (!slug) {
    const raiz = aSlug(datos.nombre ?? '') || 'cartera';
    slug = raiz;
    for (let n = 2; base.carteras.some((c) => c.slug === slug); n++) slug = `${raiz}-${n}`;
  }

  const cartera: CarteraAdmin = {
    id: actual?.id ?? `m${Date.now()}`,
    nombre: '',
    precio: null,
    precioOferta: null,
    colores: [],
    destacada: false,
    etiqueta: null,
    stock: null,
    descripcion: null,
    material: null,
    medidas: null,
    activa: true,
    ...actual,
    ...datos,
    slug,
    imagenes,
    imagenUrl: imagenes[0] ?? '',
    categoriaId,
    categoria,
  };

  if (cartera.precioOferta != null && (cartera.precio == null || cartera.precioOferta >= cartera.precio)) {
    throw new Error('El precio de oferta tiene que ser menor que el precio (y necesita un precio cargado)');
  }

  base.carteras = actual ? base.carteras.map((c) => (c.id === id ? cartera : c)) : [...base.carteras, cartera];
  guardar(base);
}

export async function adminEliminarCartera(id: string): Promise<void> {
  await esperar();
  const base = leer();
  base.carteras = base.carteras.filter((c) => c.id !== id);
  guardar(base);
}

export async function adminCrearCategoria(nombre: string): Promise<Categoria> {
  await esperar();
  const base = leer();
  const slug = aSlug(nombre);
  if (base.categorias.some((c) => c.slug === slug)) throw new Error('Ya existe una con ese nombre. Probá con otro.');
  const categoria = { id: `c${Date.now()}`, nombre: nombre.trim(), slug };
  base.categorias.push(categoria);
  guardar(base);
  return { ...categoria, cantidad: 0 };
}

// Sin Supabase: la foto queda guardada como data URL en el navegador.
export function adminSubirImagen(foto: Blob): Promise<string> {
  return new Promise((resolver, rechazar) => {
    const lector = new FileReader();
    lector.onload = () => resolver(String(lector.result));
    lector.onerror = () => rechazar(new Error('No se pudo leer la foto'));
    lector.readAsDataURL(foto);
  });
}

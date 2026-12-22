// Capa de presentación: colores de fondo, íconos y chips de cada producto.
// Las fotos de las carteras son recortes sin fondo: se apoyan sobre un color de acento.
// Si una cartera no tiene foto, se muestra el recuadro de color con un ícono.

import type { NombreIcono } from '../components/ui/Icono';

export type Acento = 'nude' | 'vainilla' | 'salvia' | 'pastel' | 'rosa-viejo' | 'caramelo';

// Fondos de foto de las tarjetas: van rotando.
export const ROTACION_TARJETAS: Acento[] = ['nude', 'vainilla', 'salvia', 'pastel'];

// Recuadros de categoría: un acento distinto por arco.
export const ROTACION_CATEGORIAS: Acento[] = ['pastel', 'salvia', 'vainilla', 'rosa-viejo', 'nude'];

export const acentoTarjeta = (indice: number) => ROTACION_TARJETAS[indice % ROTACION_TARJETAS.length];

export const ICONO_CATEGORIA: Record<string, NombreIcono> = {
  bandoleras: 'cartera',
  rinoneras: 'clutch',
  totes: 'tote',
  clutches: 'clutch',
  mochilas: 'mochila',
  billeteras: 'billetera',
  accesorios: 'tarjetero',
};

export const iconoDe = (categoria?: string | null): NombreIcono => ICONO_CATEGORIA[categoria ?? ''] ?? 'cartera';

export const tieneFoto = (url?: string | null) => Boolean(url) && !url!.includes('placehold.co');

// Muestras aproximadas de cada color de cuero. Es la única excepción a la paleta: muestran el producto real.
export const MUESTRAS: Record<string, string> = {
  suela: '#a0643b',
  negro: '#1f1a19',
  'negro brilloso': '#4a4745',
  nude: '#e3c4b0',
  chocolate: '#4a3027',
  camel: '#b98a5a',
  'rosa viejo': '#c9928a',
  dorado: '#c8a25a',
  plata: '#bdbab6',
};

export const muestraDe = (color: string) => MUESTRAS[color.toLowerCase()] ?? 'var(--dusty-rose)';

export type TipoChip = 'nuevo' | 'mas-vendido' | 'ultimas';

// El chip sale de los datos que se cargan en el panel: la etiqueta elegida o, si quedan 1 a 3, "Últimas unidades".
export function chipDe(cartera: { etiqueta: 'nuevo' | 'mas-vendido' | null; stock: number | null }): TipoChip | null {
  if (cartera.stock != null && cartera.stock > 0 && cartera.stock <= 3) return 'ultimas';
  return cartera.etiqueta;
}

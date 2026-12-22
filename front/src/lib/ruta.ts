import { useSyncExternalStore } from 'react';

// Vistas por hash, sin librería: #/producto/:slug, #/coleccion(/:categoria) y #/admin (panel).
// Cualquier otro hash (#preguntas, #nosotros…) es un ancla dentro de la home.
export type Ruta =
  | { vista: 'home'; ancla?: string }
  | { vista: 'producto'; slug: string }
  | { vista: 'coleccion'; categoria?: string }
  | { vista: 'admin' };

function leer(hash: string): Ruta {
  const limpio = decodeURIComponent(hash.replace(/^#/, ''));
  if (limpio.startsWith('/')) {
    const [, vista, param] = limpio.split('/');
    if (vista === 'producto' && param) return { vista: 'producto', slug: param };
    if (vista === 'coleccion') return { vista: 'coleccion', categoria: param || undefined };
    if (vista === 'admin') return { vista: 'admin' };
    return { vista: 'home' };
  }
  return { vista: 'home', ancla: limpio || undefined };
}

function suscribir(avisar: () => void) {
  window.addEventListener('hashchange', avisar);
  return () => window.removeEventListener('hashchange', avisar);
}

export function useRuta(): Ruta {
  const hash = useSyncExternalStore(suscribir, () => window.location.hash, () => '');
  return leer(hash);
}

export const enlace = {
  inicio: '#/',
  producto: (slug: string) => `#/producto/${encodeURIComponent(slug)}`,
  coleccion: (categoria?: string) => (categoria ? `#/coleccion/${encodeURIComponent(categoria)}` : '#/coleccion'),
};

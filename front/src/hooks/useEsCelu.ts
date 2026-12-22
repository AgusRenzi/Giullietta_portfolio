import { useSyncExternalStore } from 'react';

const CONSULTA = '(max-width: 760px)';

function suscribir(avisar: () => void) {
  const mq = window.matchMedia(CONSULTA);
  mq.addEventListener('change', avisar);
  return () => mq.removeEventListener('change', avisar);
}

// true en pantallas de celular; ahí el catálogo se muestra en carruseles por categoría.
export function useEsCelu() {
  return useSyncExternalStore(suscribir, () => window.matchMedia(CONSULTA).matches, () => false);
}

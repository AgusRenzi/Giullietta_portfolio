import { listarCarteras } from './api';

// Consulta de "Los más elegidos" en la home.
export const consultaHome = {
  queryKey: ['carteras-home'],
  queryFn: () => listarCarteras({ page: 1, limit: 12, orden: 'recientes' }),
};

// Todo el catálogo visible: lo usan las fotos de las categorías y "También te puede gustar".
export const consultaTodas = {
  queryKey: ['carteras-todas'],
  queryFn: () => listarCarteras({ page: 1, limit: 48, orden: 'recientes' }),
};

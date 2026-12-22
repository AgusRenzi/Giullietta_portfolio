import express, { Router } from 'express';
import {
  actualizarCartera,
  crearCartera,
  eliminarCartera,
  listarCarteras,
  listarCarterasAdmin,
  obtenerCartera,
} from '../controllers/carteras.controller.js';
import { crearCategoria, listarCategorias } from '../controllers/categorias.controller.js';
import { subirImagen } from '../controllers/imagenes.controller.js';
import { cachePublico } from '../middlewares/cache-publico.js';
import { requireAdmin } from '../middlewares/require-admin.js';

export const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Públicas (las consume la landing)
router.get('/carteras', cachePublico, listarCarteras);
router.get('/carteras/:slug', cachePublico, obtenerCartera);
router.get('/categorias', cachePublico, listarCategorias);

// Administración (header x-api-key). Las usa el panel en #/admin.
router.get('/admin/carteras', requireAdmin, listarCarterasAdmin);
router.post('/carteras', requireAdmin, crearCartera);
router.patch('/carteras/:id', requireAdmin, actualizarCartera);
router.delete('/carteras/:id', requireAdmin, eliminarCartera);
router.post('/categorias', requireAdmin, crearCategoria);
// La foto viaja cruda (no JSON); la clave se valida antes de leer el cuerpo.
router.post(
  '/imagenes',
  requireAdmin,
  express.raw({ type: ['image/webp', 'image/jpeg', 'image/png'], limit: '4mb' }),
  subirImagen,
);

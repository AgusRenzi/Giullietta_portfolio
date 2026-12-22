import { lazy, Suspense, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { listarCategorias } from './lib/api';
import { useRuta } from './lib/ruta';
import { Catalogo } from './components/Catalogo';
import { Categorias } from './components/home/Categorias';
import { BotonWhatsapp, Pie, Preguntas } from './components/home/Cierre';
import { Encabezado } from './components/home/Encabezado';
import { DisenoPropio } from './components/home/DisenoPropio';
import { Hero } from './components/home/Hero';
import { MasElegidos } from './components/home/MasElegidos';
import { Ficha } from './components/producto/Ficha';

// El panel se descarga solo cuando alguien entra a #/admin.
const Admin = lazy(() => import('./components/admin/Admin'));

export default function App() {
  const ruta = useRuta();
  const categorias = useQuery({ queryKey: ['categorias'], queryFn: listarCategorias });
  const clave =
    ruta.vista === 'home' ? 'home' : ruta.vista === 'producto' ? `p-${ruta.slug}` : ruta.vista === 'admin' ? 'admin' : `c-${ruta.categoria ?? ''}`;
  const ancla = ruta.vista === 'home' ? ruta.ancla : undefined;

  // Al cambiar de vista: arriba de todo, o al ancla pedida si vuelve a la home con #seccion.
  useEffect(() => {
    if (ancla) {
      document.getElementById(ancla)?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [clave, ancla]);

  if (ruta.vista === 'admin') {
    return (
      <Suspense fallback={<div className="admin-cargando" aria-busy="true" />}>
        <Admin />
      </Suspense>
    );
  }

  return (
    <>
      <a className="saltar" href="#contenido">
        Ir al contenido
      </a>
      <Encabezado enHome={ruta.vista === 'home'} />
      <main id="contenido" tabIndex={-1}>
        {ruta.vista === 'producto' ? (
          <Ficha slug={ruta.slug} />
        ) : ruta.vista === 'coleccion' ? (
          <Catalogo categoria={ruta.categoria} />
        ) : (
          <>
            <Hero />
            <Categorias />
            <MasElegidos />
            <DisenoPropio />
            <Preguntas />
          </>
        )}
      </main>
      <Pie categorias={categorias.data ?? []} />
      <BotonWhatsapp />
    </>
  );
}

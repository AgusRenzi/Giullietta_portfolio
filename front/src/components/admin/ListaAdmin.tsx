import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminActualizarCartera, adminEliminarCartera, adminListarCarteras, ErrorApi, type CarteraAdmin } from '../../lib/api';
import { formatearPrecio } from '../../lib/contacto';
import { enlace } from '../../lib/ruta';

interface Props {
  clave: string;
  onNueva: () => void;
  onEditar: (cartera: CarteraAdmin) => void;
  onAviso: (mensaje: string) => void;
  onClaveInvalida: () => void;
}

export function ListaAdmin({ clave, onNueva, onEditar, onAviso, onClaveInvalida }: Props) {
  const cliente = useQueryClient();
  const [busqueda, setBusqueda] = useState('');
  const [borrando, setBorrando] = useState<string | null>(null);

  const lista = useQuery({ queryKey: ['admin-carteras', clave], queryFn: () => adminListarCarteras(clave) });

  const alFallar = (error: Error) => {
    if (error instanceof ErrorApi && error.status === 401) return onClaveInvalida();
    onAviso(error.message);
  };
  // Después de cualquier cambio se refrescan el panel y la web.
  const refrescar = () => cliente.invalidateQueries();

  const visibilidad = useMutation({
    mutationFn: (c: CarteraAdmin) => adminActualizarCartera(clave, c.id, { activa: !c.activa }),
    onSuccess: (_, c) => {
      onAviso(c.activa ? `«${c.nombre}» quedó oculta.` : `«${c.nombre}» ya se ve en la web.`);
      return refrescar();
    },
    onError: alFallar,
  });

  const eliminar = useMutation({
    mutationFn: (c: CarteraAdmin) => adminEliminarCartera(clave, c.id),
    onSuccess: (_, c) => {
      setBorrando(null);
      onAviso(`Se eliminó «${c.nombre}».`);
      return refrescar();
    },
    onError: alFallar,
  });

  const texto = busqueda.trim().toLowerCase();
  const carteras = (lista.data ?? []).filter(
    (c) => !texto || c.nombre.toLowerCase().includes(texto) || c.categoria?.nombre.toLowerCase().includes(texto),
  );

  return (
    <section aria-labelledby="lista-titulo">
      <div className="admin-cabecera">
        <div>
          <h1 id="lista-titulo" className="admin__h1">
            Carteras
          </h1>
          {lista.data && (
            <p className="admin__ayuda">
              {lista.data.length} en total · {lista.data.filter((c) => c.activa).length} visibles en la web
            </p>
          )}
        </div>
        <button type="button" className="admin-boton admin-boton--lleno" onClick={onNueva}>
          Agregar cartera
        </button>
      </div>

      <label className="campo admin-buscar">
        <span className="campo__nombre">Buscar</span>
        <input type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Nombre o categoría" />
      </label>

      {lista.isPending ? (
        <p className="admin__ayuda" aria-busy="true">
          Cargando…
        </p>
      ) : lista.isError ? (
        <div className="admin-vacio">
          <p>{lista.error instanceof ErrorApi && lista.error.status === 401 ? 'La clave no es válida.' : 'No se pudo cargar la lista.'}</p>
          <button type="button" className="admin-boton" onClick={() => lista.refetch()}>
            Reintentar
          </button>
        </div>
      ) : carteras.length === 0 ? (
        <div className="admin-vacio">
          <p>{texto ? 'Ninguna cartera coincide con la búsqueda.' : 'Todavía no hay carteras cargadas.'}</p>
        </div>
      ) : (
        <ul className="admin-lista">
          {carteras.map((c) => (
            <li key={c.id} className={`admin-fila${c.activa ? '' : ' admin-fila--oculta'}`}>
              <span className="admin-fila__foto">{c.imagenUrl ? <img src={c.imagenUrl} alt="" loading="lazy" /> : <span>Sin foto</span>}</span>
              <span className="admin-fila__datos">
                <strong className="admin-fila__nombre">{c.nombre}</strong>
                <span className="admin-fila__meta">
                  {c.categoria?.nombre ?? 'Sin categoría'} · {c.precio != null ? formatearPrecio(c.precioOferta ?? c.precio) : 'Sin precio'}
                  {c.precioOferta != null && ' (oferta)'}
                  {c.stock != null && ` · stock ${c.stock}`}
                </span>
                {!c.activa && <span className="admin-fila__estado">Oculta</span>}
              </span>

              {borrando === c.id ? (
                <span className="admin-fila__acciones admin-fila__confirmar" role="group" aria-label={`Confirmar eliminación de ${c.nombre}`}>
                  <span>¿Eliminarla para siempre?</span>
                  <button type="button" className="admin-boton admin-boton--peligro" disabled={eliminar.isPending} onClick={() => eliminar.mutate(c)}>
                    {eliminar.isPending ? 'Eliminando…' : 'Sí, eliminar'}
                  </button>
                  <button type="button" className="admin-boton" onClick={() => setBorrando(null)}>
                    No
                  </button>
                </span>
              ) : (
                <span className="admin-fila__acciones">
                  <label className="interruptor">
                    <input type="checkbox" checked={c.activa} disabled={visibilidad.isPending} onChange={() => visibilidad.mutate(c)} />
                    <span>Visible</span>
                  </label>
                  {c.activa && (
                    <a className="admin-boton" href={enlace.producto(c.slug)} target="_blank" rel="noreferrer">
                      Ver
                    </a>
                  )}
                  <button type="button" className="admin-boton" onClick={() => onEditar(c)}>
                    Editar
                  </button>
                  <button type="button" className="admin-boton admin-boton--texto" onClick={() => setBorrando(c.id)} aria-label={`Eliminar ${c.nombre}`}>
                    Eliminar
                  </button>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

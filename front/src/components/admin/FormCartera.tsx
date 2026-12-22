import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  adminActualizarCartera,
  adminCrearCartera,
  adminCrearCategoria,
  ErrorApi,
  listarCategorias,
  type CarteraAdmin,
  type Categoria,
  type DatosCartera,
  type Etiqueta,
} from '../../lib/api';
import { Fotos } from './Fotos';

interface Props {
  clave: string;
  cartera: CarteraAdmin | null;
  onListo: (mensaje: string) => void;
  onCancelar: () => void;
  onClaveInvalida: () => void;
}

// Los números se escriben como texto ("48.900"): se guardan solo los dígitos.
const aNumero = (texto: string) => {
  const digitos = texto.replace(/\D/g, '');
  return digitos ? Number(digitos) : null;
};
const aTexto = (n: number | null | undefined) => (n == null ? '' : String(n));
const vacioANull = (texto: string) => texto.trim() || null;

const NUEVA = '__nueva__';

export function FormCartera({ clave, cartera, onListo, onCancelar, onClaveInvalida }: Props) {
  const cliente = useQueryClient();
  const categorias = useQuery({ queryKey: ['categorias'], queryFn: listarCategorias });

  const [nombre, setNombre] = useState(cartera?.nombre ?? '');
  const [categoriaId, setCategoriaId] = useState(cartera?.categoriaId ?? '');
  const [nuevaCategoria, setNuevaCategoria] = useState('');
  const [precio, setPrecio] = useState(aTexto(cartera?.precio));
  const [precioOferta, setPrecioOferta] = useState(aTexto(cartera?.precioOferta));
  const [descripcion, setDescripcion] = useState(cartera?.descripcion ?? '');
  const [material, setMaterial] = useState(cartera?.material ?? '');
  const [medidas, setMedidas] = useState(cartera?.medidas ?? '');
  const [colores, setColores] = useState(cartera?.colores.join(', ') ?? '');
  const [stock, setStock] = useState(aTexto(cartera?.stock));
  const [etiqueta, setEtiqueta] = useState<Etiqueta | ''>(cartera?.etiqueta ?? '');
  const [destacada, setDestacada] = useState(cartera?.destacada ?? false);
  const [activa, setActiva] = useState(cartera?.activa ?? true);
  const [imagenes, setImagenes] = useState<string[]>(cartera?.imagenes ?? []);

  const [subiendo, setSubiendo] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [creandoCategoria, setCreandoCategoria] = useState(false);
  const [error, setError] = useState('');
  const [errores, setErrores] = useState<Record<string, string>>({});

  const fallar = (err: unknown) => {
    if (err instanceof ErrorApi && err.status === 401) return onClaveInvalida();
    setError(err instanceof Error ? err.message : 'No se pudo guardar.');
    if (err instanceof ErrorApi) {
      setErrores(Object.fromEntries(Object.entries(err.campos).map(([campo, mensajes]) => [campo, mensajes[0]])));
    }
  };

  const crearCategoria = async () => {
    const texto = nuevaCategoria.trim();
    if (texto.length < 2) return setErrores((e) => ({ ...e, categoriaId: 'Escribí el nombre de la categoría.' }));
    setCreandoCategoria(true);
    try {
      const creada = await adminCrearCategoria(clave, texto);
      // Se suma a mano: la lista pública puede tardar un minuto en refrescarse.
      cliente.setQueryData<Categoria[]>(['categorias'], (lista = []) => [...lista, creada].sort((a, b) => a.nombre.localeCompare(b.nombre)));
      setCategoriaId(creada.id);
      setNuevaCategoria('');
      setErrores((e) => {
        const resto = { ...e };
        delete resto.categoriaId;
        return resto;
      });
    } catch (err) {
      if (err instanceof ErrorApi && err.status === 401) return onClaveInvalida();
      setErrores((e) => ({ ...e, categoriaId: err instanceof Error ? err.message : 'No se pudo crear.' }));
    } finally {
      setCreandoCategoria(false);
    }
  };

  const guardar = async (e: FormEvent) => {
    e.preventDefault();
    const datos: DatosCartera = {
      nombre: nombre.trim(),
      categoriaId: categoriaId && categoriaId !== NUEVA ? categoriaId : null,
      precio: aNumero(precio),
      precioOferta: aNumero(precioOferta),
      descripcion: vacioANull(descripcion),
      material: vacioANull(material),
      medidas: vacioANull(medidas),
      colores: colores
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean),
      imagenes,
      etiqueta: etiqueta || null,
      stock: aNumero(stock),
      destacada,
      activa,
    };

    // Lo básico se revisa acá para avisar al toque; el backend vuelve a validar todo.
    const locales: Record<string, string> = {};
    if (datos.nombre.length < 2) locales.nombre = 'Poné un nombre de al menos 2 letras.';
    if (datos.precioOferta != null && (datos.precio == null || datos.precioOferta >= datos.precio)) {
      locales.precioOferta = 'Tiene que ser menor que el precio (y necesita un precio cargado).';
    }
    setErrores(locales);
    if (Object.keys(locales).length > 0) {
      setError('Revisá los campos marcados.');
      return;
    }

    setGuardando(true);
    setError('');
    try {
      if (cartera) await adminActualizarCartera(clave, cartera.id, datos);
      else await adminCrearCartera(clave, datos);
      await cliente.invalidateQueries();
      onListo(cartera ? `Se guardaron los cambios de «${datos.nombre}».` : `«${datos.nombre}» ya está cargada.`);
    } catch (err) {
      fallar(err);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <form className="admin-form" onSubmit={guardar} noValidate>
      <div className="admin-cabecera">
        <h1 className="admin__h1">{cartera ? `Editar «${cartera.nombre}»` : 'Nueva cartera'}</h1>
        <button type="button" className="admin-boton admin-boton--texto" onClick={onCancelar}>
          Volver a la lista
        </button>
      </div>

      <div className="admin-form__columnas">
        <div className="admin-tarjeta admin-form__grupo">
          <h2 className="admin__h2">Datos</h2>
          <Campo etiqueta="Nombre" error={errores.nombre}>
            {(props) => <input {...props} value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={120} required />}
          </Campo>

          <Campo etiqueta="Categoría" error={errores.categoriaId}>
            {(props) => (
              <select {...props} value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)}>
                <option value="">Sin categoría</option>
                {categorias.data?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
                <option value={NUEVA}>+ Nueva categoría…</option>
              </select>
            )}
          </Campo>
          {categoriaId === NUEVA && (
            <div className="admin-form__nueva">
              <Campo etiqueta="Nombre de la categoría nueva">
                {(props) => (
                  <input
                    {...props}
                    value={nuevaCategoria}
                    onChange={(e) => setNuevaCategoria(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        void crearCategoria();
                      }
                    }}
                    maxLength={60}
                    autoFocus
                  />
                )}
              </Campo>
              <button type="button" className="admin-boton" onClick={crearCategoria} disabled={creandoCategoria}>
                {creandoCategoria ? 'Creando…' : 'Crear'}
              </button>
            </div>
          )}

          <div className="admin-form__par">
            <Campo etiqueta="Precio" ayuda="En pesos. Vacío: la cartera sale sin precio." error={errores.precio}>
              {(props) => <input {...props} inputMode="numeric" value={precio} onChange={(e) => setPrecio(e.target.value)} placeholder="Ej: 48900" />}
            </Campo>
            <Campo etiqueta="Precio de oferta" ayuda="Opcional. Se muestra tachado el precio." error={errores.precioOferta}>
              {(props) => <input {...props} inputMode="numeric" value={precioOferta} onChange={(e) => setPrecioOferta(e.target.value)} />}
            </Campo>
          </div>

          <Campo etiqueta="Descripción" ayuda="Opcional. Se ve en la ficha del producto." error={errores.descripcion}>
            {(props) => <textarea {...props} rows={4} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} maxLength={2000} />}
          </Campo>

          <div className="admin-form__par">
            <Campo etiqueta="Material" ayuda="Opcional." error={errores.material}>
              {(props) => <input {...props} value={material} onChange={(e) => setMaterial(e.target.value)} maxLength={80} />}
            </Campo>
            <Campo etiqueta="Medidas" ayuda="Opcional. Ej: 24 × 16 × 8 cm" error={errores.medidas}>
              {(props) => <input {...props} value={medidas} onChange={(e) => setMedidas(e.target.value)} maxLength={80} />}
            </Campo>
          </div>

          <Campo etiqueta="Colores" ayuda="Separados por coma. Ej: Negro, Nude" error={errores.colores}>
            {(props) => <input {...props} value={colores} onChange={(e) => setColores(e.target.value)} />}
          </Campo>
        </div>

        <div className="admin-form__lado">
          <div className="admin-tarjeta admin-form__grupo">
            <Fotos clave={clave} imagenes={imagenes} onCambiar={setImagenes} onError={setError} onSubiendo={setSubiendo} />
            {errores.imagenes && <p className="campo__error">{errores.imagenes}</p>}
          </div>

          <div className="admin-tarjeta admin-form__grupo">
            <h2 className="admin__h2">En la web</h2>
            <Campo etiqueta="Stock" ayuda="Opcional. Vacío: no se muestra. Con 1 a 3 aparece «Últimas unidades»." error={errores.stock}>
              {(props) => <input {...props} inputMode="numeric" value={stock} onChange={(e) => setStock(e.target.value)} />}
            </Campo>
            <Campo etiqueta="Etiqueta sobre la foto" error={errores.etiqueta}>
              {(props) => (
                <select {...props} value={etiqueta} onChange={(e) => setEtiqueta(e.target.value as Etiqueta | '')}>
                  <option value="">Ninguna</option>
                  <option value="nuevo">Nuevo</option>
                  <option value="mas-vendido">Más vendido</option>
                </select>
              )}
            </Campo>
            <label className="interruptor interruptor--fila">
              <input type="checkbox" checked={activa} onChange={(e) => setActiva(e.target.checked)} />
              <span>Visible en la web</span>
            </label>
            <label className="interruptor interruptor--fila">
              <input type="checkbox" checked={destacada} onChange={(e) => setDestacada(e.target.checked)} />
              <span>Destacada (sale primero en la home y en la colección)</span>
            </label>
          </div>
        </div>
      </div>

      <div className="admin-form__pie">
        {error && (
          <p className="campo__error" role="alert">
            {error}
          </p>
        )}
        <button type="button" className="admin-boton" onClick={onCancelar}>
          Cancelar
        </button>
        <button type="submit" className="admin-boton admin-boton--lleno" disabled={guardando || subiendo}>
          {subiendo ? 'Esperando las fotos…' : guardando ? 'Guardando…' : cartera ? 'Guardar cambios' : 'Agregar cartera'}
        </button>
      </div>
    </form>
  );
}

// Etiqueta + control + ayuda + error, con los ids conectados para lectores de pantalla.
function Campo({
  etiqueta,
  ayuda,
  error,
  children,
}: {
  etiqueta: string;
  ayuda?: string;
  error?: string;
  children: (props: { id: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }) => ReactNode;
}) {
  const id = useId();
  const describe = [ayuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className="campo">
      <label className="campo__nombre" htmlFor={id}>
        {etiqueta}
      </label>
      {children({ id, 'aria-describedby': describe, 'aria-invalid': error ? true : undefined })}
      {ayuda && (
        <p id={`${id}-ayuda`} className="campo__ayuda">
          {ayuda}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="campo__error">
          {error}
        </p>
      )}
    </div>
  );
}

import { useEffect, useId, useRef, useState, type DragEvent } from 'react';
import { adminSubirImagen, USAR_MOCK } from '../../lib/api';

const MAXIMO = 12;
// Lado mayor de la foto guardada. En modo de prueba, más chica para que entre en el navegador.
const LADO = USAR_MOCK ? 900 : 1600;

// Achica la foto y la pasa a webp en el navegador (conserva la transparencia de los recortes sin fondo).
async function achicar(archivo: File): Promise<Blob> {
  const imagen = await createImageBitmap(archivo);
  const escala = Math.min(1, LADO / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.round(imagen.width * escala);
  lienzo.height = Math.round(imagen.height * escala);
  lienzo.getContext('2d')!.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  imagen.close();
  const blob = await new Promise<Blob | null>((listo) => lienzo.toBlob(listo, 'image/webp', 0.86));
  if (!blob) throw new Error('No se pudo preparar la foto');
  return blob;
}

interface Props {
  clave: string;
  imagenes: string[];
  onCambiar: (imagenes: string[]) => void;
  onError: (mensaje: string) => void;
  onSubiendo: (subiendo: boolean) => void;
}

export function Fotos({ clave, imagenes, onCambiar, onError, onSubiendo }: Props) {
  const entrada = useRef<HTMLInputElement>(null);
  const ayudaId = useId();
  const [pendientes, setPendientes] = useState(0);
  const [encima, setEncima] = useState(false);
  // La lista más nueva, para sumar fotos que terminan de subir mientras se reordena o se quita otra.
  const actuales = useRef(imagenes);
  useEffect(() => {
    actuales.current = imagenes;
  }, [imagenes]);

  const subir = async (archivos: File[]) => {
    const fotos = archivos.filter((a) => a.type.startsWith('image/'));
    if (fotos.length < archivos.length) onError('Algunos archivos no eran fotos y se dejaron afuera.');
    const lugar = MAXIMO - actuales.current.length;
    if (lugar <= 0) return onError(`Máximo ${MAXIMO} fotos por cartera.`);
    const tanda = fotos.slice(0, lugar);
    if (fotos.length > lugar) onError(`Solo entraban ${lugar} fotos más (máximo ${MAXIMO}).`);

    setPendientes((n) => n + tanda.length);
    for (const archivo of tanda) {
      try {
        const url = await adminSubirImagen(clave, await achicar(archivo));
        actuales.current = [...actuales.current, url];
        onCambiar(actuales.current);
      } catch (error) {
        onError(error instanceof Error && error.message !== 'The source image could not be decoded.' ? `${archivo.name}: ${error.message}` : `${archivo.name}: no se pudo leer. Probá con JPG, PNG o WEBP.`);
      } finally {
        setPendientes((n) => n - 1);
      }
    }
  };

  // Mientras haya fotos subiendo, el formulario no se puede guardar.
  useEffect(() => onSubiendo(pendientes > 0), [pendientes, onSubiendo]);

  const mover = (desde: number, hasta: number) => {
    const copia = [...imagenes];
    const [foto] = copia.splice(desde, 1);
    copia.splice(hasta, 0, foto);
    onCambiar(copia);
  };

  const soltar = (e: DragEvent) => {
    e.preventDefault();
    setEncima(false);
    void subir([...e.dataTransfer.files]);
  };

  return (
    <fieldset className="fotos">
      <legend className="campo__nombre">Fotos</legend>
      <p id={ayudaId} className="admin__ayuda">
        La primera es la principal (la de la tarjeta). Mejor si son recortes sin fondo o fotos cuadradas. Se achican solas antes de subir.
      </p>

      {(imagenes.length > 0 || pendientes > 0) && (
        <ol className="fotos__grilla">
          {imagenes.map((src, i) => (
            <li key={src} className="fotos__item">
              <img src={src} alt={`Foto ${i + 1}`} />
              {i === 0 && <span className="fotos__principal">Principal</span>}
              <span className="fotos__botones">
                <button type="button" onClick={() => mover(i, i - 1)} disabled={i === 0} aria-label={`Mover la foto ${i + 1} antes`}>
                  ‹
                </button>
                <button type="button" onClick={() => mover(i, i + 1)} disabled={i === imagenes.length - 1} aria-label={`Mover la foto ${i + 1} después`}>
                  ›
                </button>
                <button type="button" onClick={() => onCambiar(imagenes.filter((_, j) => j !== i))} aria-label={`Quitar la foto ${i + 1}`}>
                  ✕
                </button>
              </span>
            </li>
          ))}
          {Array.from({ length: pendientes }, (_, i) => (
            <li key={`p${i}`} className="fotos__item fotos__item--subiendo" aria-hidden="true">
              <span>Subiendo…</span>
            </li>
          ))}
        </ol>
      )}

      {imagenes.length < MAXIMO && (
        <div
          className={`fotos__zona${encima ? ' fotos__zona--encima' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setEncima(true);
          }}
          onDragLeave={() => setEncima(false)}
          onDrop={soltar}
        >
          <button type="button" className="admin-boton" onClick={() => entrada.current?.click()} aria-describedby={ayudaId}>
            Elegir fotos
          </button>
          <span className="fotos__o">o arrastralas acá</span>
          <input
            ref={entrada}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              void subir([...(e.target.files ?? [])]);
              e.target.value = '';
            }}
          />
        </div>
      )}
    </fieldset>
  );
}

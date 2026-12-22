import { tieneFoto, type Acento } from '../../data/presentacion';
import { Icono, type NombreIcono } from './Icono';

// Foto del producto o, mientras no haya foto real, un recuadro de color de acento con un ícono de línea.
interface Props {
  src?: string | null;
  alt: string;
  acento: Acento;
  icono: NombreIcono;
  forma?: 'arco' | 'tarjeta' | 'recuadro' | 'recto';
  // contenida: la foto entera, con aire, sobre el color de acento (para los recortes sin fondo).
  ajuste?: 'cubre' | 'contenida';
  etiqueta?: boolean;
  carga?: 'lazy' | 'eager';
  // Dentro de un enlace que ya nombra el producto: se oculta a lectores de pantalla.
  decorativo?: boolean;
  className?: string;
}

export function Foto({ src, alt, acento, icono, forma = 'recuadro', etiqueta = true, carga = 'lazy', decorativo = false, ajuste = 'cubre', className = '' }: Props) {
  const clases = `foto foto--${forma} foto--${ajuste} acento--${acento} ${className}`.trim();
  if (tieneFoto(src)) {
    return (
      <figure className={clases}>
        <img src={src!} alt={decorativo ? '' : alt} loading={carga} decoding="async" />
      </figure>
    );
  }
  return (
    <figure className={`${clases} foto--placeholder`} {...(decorativo ? { 'aria-hidden': true } : { role: 'img', 'aria-label': alt })}>
      <Icono nombre={icono} className="foto__icono" />
      {etiqueta && (
        <span className="foto__etiqueta" aria-hidden="true">
          Foto
        </span>
      )}
    </figure>
  );
}

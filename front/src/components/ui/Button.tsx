import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { Icono } from './Icono';

// Botón pill. principal: dusty rose lleno · borde: transparente con borde dusty rose ·
// claro: para fondos oscuros (borde y texto crema) · oscuro: verde oliva lleno.
type Variante = 'principal' | 'borde' | 'claro' | 'oscuro';

interface Comun {
  variante?: Variante;
  flecha?: boolean;
  bloque?: boolean;
  children: ReactNode;
  className?: string;
}

type ComoEnlace = Comun & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };
type ComoBoton = Comun & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };

export function Button(props: ComoEnlace | ComoBoton) {
  const { variante = 'principal', flecha = true, bloque = false, children, className = '', ...resto } = props;
  const clases = `boton boton--${variante}${bloque ? ' boton--bloque' : ''} ${className}`.trim();
  const contenido = (
    <>
      <span>{children}</span>
      {flecha && <Icono nombre="flecha-der" className="boton__flecha" />}
    </>
  );

  if ('href' in resto && resto.href !== undefined) {
    return (
      <a className={clases} {...(resto as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {contenido}
      </a>
    );
  }
  return (
    <button type="button" className={clases} {...(resto as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {contenido}
    </button>
  );
}

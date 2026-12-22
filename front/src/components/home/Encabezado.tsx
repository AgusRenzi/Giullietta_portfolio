import { useCallback, useEffect, useRef, useState } from 'react';
import { whatsappUrl } from '../../lib/contacto';
import { enlace } from '../../lib/ruta';
import { Button } from '../ui/Button';
import { Icono } from '../ui/Icono';
import { Logo } from '../ui/Logo';

const MENU = [
  { texto: 'Carteras', href: enlace.coleccion() },
  { texto: 'Riñoneras', href: enlace.coleccion('rinoneras') },
  { texto: 'Mochilas', href: enlace.coleccion('mochilas') },
  { texto: 'Nosotros', href: '#diseno' },
];

const MENU_CELU = [...MENU, { texto: 'Preguntas frecuentes', href: '#preguntas' }];

// Distancia de scroll a partir de la cual entra el encabezado fijo en la home.
const UMBRAL_FIJO = 640;

/**
 * En la home: encabezado transparente sobre la foto (sin logo: el logo está en el arco) y un
 * encabezado fijo con el logo chico que entra al bajar. En las otras páginas, solo el fijo, siempre visible.
 */
export function Encabezado({ enHome }: { enHome: boolean }) {
  const [abierto, setAbierto] = useState(false);
  const [bajo, setBajo] = useState(false);

  useEffect(() => {
    if (!enHome) return;
    const revisar = () => setBajo(window.scrollY > UMBRAL_FIJO);
    revisar();
    window.addEventListener('scroll', revisar, { passive: true });
    return () => window.removeEventListener('scroll', revisar);
  }, [enHome]);

  const fijoVisible = !enHome || bajo;
  const abrir = () => setAbierto(true);
  const cerrarMenu = useCallback(() => setAbierto(false), []);

  return (
    <>
      {enHome && (
        <header className="encabezado-hero">
          <BotonMenu onClick={abrir} />
          <Navegacion etiqueta="Principal" />
          <div className="encabezado__derecha">
            <a className="encabezado__icono" href="#preguntas" aria-label="Preguntas frecuentes">
              <Icono nombre="pregunta" />
            </a>
            <Corazon />
            <BotonWhatsappHeader />
          </div>
        </header>
      )}

      <header
        className={`encabezado-fijo${enHome ? '' : ' encabezado-fijo--siempre'}${fijoVisible ? ' es-visible' : ''}`}
        inert={!fijoVisible}
        aria-hidden={!fijoVisible}
      >
        <div className="encabezado-fijo__izquierda">
          <BotonMenu onClick={abrir} />
          <Navegacion etiqueta={enHome ? 'Principal (fijo)' : 'Principal'} />
        </div>
        <a className="encabezado-fijo__logo" href={enlace.inicio} aria-label="Giulietta, volver al inicio">
          <Logo decorativo />
        </a>
        <div className="encabezado__derecha">
          <Corazon />
          <BotonWhatsappHeader />
        </div>
      </header>

      {abierto && <MenuCelu onCerrar={cerrarMenu} />}
    </>
  );
}

function Navegacion({ etiqueta }: { etiqueta: string }) {
  return (
    <nav className="encabezado__nav" aria-label={etiqueta}>
      {MENU.map((m) => (
        <a key={m.texto} href={m.href}>
          {m.texto}
        </a>
      ))}
    </nav>
  );
}

function BotonMenu({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="encabezado__hamburguesa" aria-haspopup="dialog" aria-label="Abrir menú" onClick={onClick}>
      <Icono nombre="menu" />
    </button>
  );
}

// TODO: corazón decorativo como en el diseño; todavía no hay lógica de favoritos.
function Corazon() {
  return (
    <span className="encabezado__icono encabezado__icono--deco" aria-hidden="true">
      <Icono nombre="corazon" />
    </span>
  );
}

function BotonWhatsappHeader() {
  return (
    <a className="encabezado__whatsapp" href={whatsappUrl()} target="_blank" rel="noreferrer">
      WhatsApp
    </a>
  );
}

// Menú del celular a pantalla completa. Escape cierra, el foco queda adentro y vuelve al botón que lo abrió.
function MenuCelu({ onCerrar }: { onCerrar: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const cerrar = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const anterior = document.activeElement as HTMLElement | null;
    const scrollPrevio = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    cerrar.current?.focus();

    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCerrar();
        return;
      }
      if (e.key !== 'Tab' || !panel.current) return;
      const enfocables = panel.current.querySelectorAll<HTMLElement>('a[href], button');
      const primero = enfocables[0];
      const ultimo = enfocables[enfocables.length - 1];
      if (e.shiftKey && document.activeElement === primero) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primero.focus();
      }
    };
    window.addEventListener('keydown', alTeclear);

    return () => {
      window.removeEventListener('keydown', alTeclear);
      document.body.style.overflow = scrollPrevio;
      anterior?.focus({ preventScroll: true });
    };
  }, [onCerrar]);

  return (
    <div ref={panel} className="menu-celu" role="dialog" aria-modal="true" aria-label="Menú">
      <div className="menu-celu__cabecera">
        <Logo className="menu-celu__logo" />
        <button ref={cerrar} type="button" className="encabezado__hamburguesa" aria-label="Cerrar menú" onClick={onCerrar}>
          <Icono nombre="cerrar" />
        </button>
      </div>
      <nav aria-label="Principal (celular)">
        {MENU_CELU.map((m) => (
          <a key={m.texto} href={m.href} onClick={onCerrar}>
            {m.texto}
          </a>
        ))}
      </nav>
      <Button href={whatsappUrl()} target="_blank" rel="noreferrer" bloque flecha={false}>
        Escribinos por WhatsApp
      </Button>
    </div>
  );
}

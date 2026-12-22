// Íconos de línea fina, de un solo color (toman currentColor). Nada de rellenos de colores.
const TRAZOS = {
  cartera: (
    <>
      <path d="M8.5 8.5V7a3.5 3.5 0 0 1 7 0v1.5" />
      <path d="M4.6 8.5h14.8l1.4 11a1 1 0 0 1-1 1.1H4.2a1 1 0 0 1-1-1.1z" />
      <path d="M4.4 10.2c4.9 2 10.3 2 15.2 0" />
      <circle cx="12" cy="11.9" r="1.1" />
    </>
  ),
  tote: (
    <>
      <path d="M8 9V6.5a4 4 0 0 1 8 0V9" />
      <path d="M4 9h16l-1.2 11.4a1 1 0 0 1-1 .9H6.2a1 1 0 0 1-1-.9z" />
    </>
  ),
  clutch: (
    <>
      <rect x="3" y="8" width="18" height="10" rx="1.5" />
      <path d="M3.2 8.6 12 13.5l8.8-4.9" />
      <circle cx="12" cy="13.5" r="1" />
    </>
  ),
  mochila: (
    <>
      <path d="M9.5 4.5a2.5 2.5 0 0 1 5 0" />
      <path d="M6.5 7.5c0-1.7 1.3-3 3-3h5c1.7 0 3 1.3 3 3v12a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 19.5z" />
      <path d="M6.6 9.5c3.6 1.5 7.2 1.5 10.8 0" />
      <path d="M12 10.6v2.2" />
      <rect x="8.5" y="14" width="7" height="4.5" rx="1" />
    </>
  ),
  billetera: (
    <>
      <path d="M3.5 7.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" />
      <path d="M3.6 7.8c5.6.9 11.2.9 16.8 0" />
      <path d="M20.5 10.5h-4a1.5 1.5 0 0 0-1.5 1.5v1a1.5 1.5 0 0 0 1.5 1.5h4" />
      <circle cx="17" cy="12.5" r=".8" />
    </>
  ),
  tarjetero: (
    <>
      <rect x="2.5" y="5" width="15" height="10" rx="1.5" />
      <path d="M2.5 8h15" />
      <path d="M5 11.5h3" />
      <circle cx="17.5" cy="16" r="4" />
      <circle cx="17.5" cy="16" r="2.4" />
    </>
  ),
  regalo: (
    <>
      <rect x="4" y="9" width="16" height="11" rx="1" />
      <path d="M3 9h18M12 9v11" />
      <path d="M12 9c-1.5-3-5-3.5-5-1.5S10 9 12 9zm0 0c1.5-3 5-3.5 5-1.5S14 9 12 9z" />
    </>
  ),
  pagos: (
    <>
      <rect x="2.5" y="5" width="15" height="10" rx="1.5" />
      <path d="M2.5 8h15M5 11.5h3" />
      <circle cx="17.5" cy="16" r="4" />
      <path d="M17.5 14v4M16 16h3" />
    </>
  ),
  corazon: (
    <>
      <path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 1-.3 2-.7 2.9" />
      <path d="M12 20s2.6-1.6 4.7-3.9" />
      <path d="M19.5 3.5v3M18 5h3" />
    </>
  ),
  pregunta: (
    <>
      <path d="M12 3.5a8.5 8.5 0 0 0-7.4 12.7L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5z" />
      <path d="M9.8 9.6a2.3 2.3 0 1 1 3.2 2.1c-.6.3-1 .8-1 1.5v.4" />
      <circle cx="12" cy="16.2" r=".4" />
    </>
  ),
  'flecha-der': <path d="M5 12h14M14 7l5 5-5 5" />,
  'flecha-izq': <path d="M19 12H5M10 7l-5 5 5 5" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  cerrar: <path d="M6 6l12 12M18 6 6 18" />,
  whatsapp: (
    <>
      <path d="M12 3.5a8.5 8.5 0 0 0-7.4 12.7L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5z" />
      <path d="M9 8.5c-.4.5-.6 1-.5 1.7.3 1.9 2.5 4.6 4.7 5.2.8.2 1.4 0 1.9-.5l.4-.6-1.8-1-.8.8c-1-.4-2.1-1.5-2.5-2.5l.8-.8-1-1.8z" />
    </>
  ),
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17" cy="7" r=".6" />
    </>
  ),
} as const;

export type NombreIcono = keyof typeof TRAZOS;

export function Icono({ nombre, className = '', titulo }: { nombre: NombreIcono; className?: string; titulo?: string }) {
  return (
    <svg
      className={`icono ${className}`.trim()}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={titulo ? 'img' : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      focusable="false"
    >
      {TRAZOS[nombre]}
    </svg>
  );
}

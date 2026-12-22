import { instagramUrl, whatsappUrl } from '../../lib/contacto';
import { enlace } from '../../lib/ruta';
import { Icono } from '../ui/Icono';
import { Logo } from '../ui/Logo';

const PREGUNTAS = [
  {
    p: '¿Cómo compro una cartera?',
    r: 'Elegí modelo y color y tocá “Consultar”. El mensaje ya sale con la cartera que elegiste; te respondemos por ahí con disponibilidad y forma de pago.',
  },
  {
    p: '¿Las hacen ustedes?',
    r: 'Las diseñamos nosotros: el molde de cada modelo es de Giulietta. La fabricación la hace un taller externo que trabaja con esos moldes.',
  },
  {
    p: '¿Los precios están actualizados?',
    r: 'Sí. Los precios de la web son los vigentes, en pesos. Si una cartera está en oferta, ves el precio anterior tachado al lado.',
  },
  {
    p: '¿Cómo sé si hay stock?',
    r: 'Cada cartera avisa cuando quedan pocas. Si dice “Sin stock por ahora”, escribinos igual y te avisamos cuando vuelva.',
  },
  {
    p: '¿Hacen envíos?',
    r: 'Sí, hacemos envíos a todo el país. Coordinamos el envío por WhatsApp cuando confirmás tu pedido.',
  },
  {
    p: '¿Qué medios de pago aceptan?',
    r: 'Te los pasamos por WhatsApp cuando confirmamos tu pedido.',
  },
];

export function Preguntas() {
  return (
    <section id="preguntas" className="seccion preguntas" aria-labelledby="preguntas-titulo">
      <h2 id="preguntas-titulo" className="titulo-h2">
        Preguntas frecuentes
      </h2>
      <div className="preguntas__lista">
        {PREGUNTAS.map(({ p, r }) => (
          <details key={p}>
            <summary>
              {p}
              <svg className="chevron" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </summary>
            <p>{r}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

// Franja rosa pastel: cursiva dusty rose, título verde oliva y botón principal.
export function Pie({ categorias }: { categorias: { nombre: string; slug: string }[] }) {
  return (
    <footer className="pie">
      <div className="pie__marca">
        <Logo tono="crema" className="pie__logo" />
        <p className="acento pie__gracias">gracias por elegirnos</p>
      </div>
      <nav className="pie__columna" aria-labelledby="pie-tienda">
        <p id="pie-tienda" className="etiqueta">Tienda</p>
        <ul>
          {categorias.map((c) => (
            <li key={c.slug}>
              <a href={enlace.coleccion(c.slug)}>{c.nombre}</a>
            </li>
          ))}
        </ul>
      </nav>
      <nav className="pie__columna" aria-labelledby="pie-ayuda">
        <p id="pie-ayuda" className="etiqueta">Ayuda</p>
        <ul>
          <li><a href="#preguntas">Envíos</a></li>
          <li><a href="#preguntas">Pagos</a></li>
          <li><a href="#preguntas">Preguntas frecuentes</a></li>
        </ul>
      </nav>
      <nav className="pie__columna" aria-labelledby="pie-contacto">
        <p id="pie-contacto" className="etiqueta">Contacto</p>
        <ul>
          <li><a href={whatsappUrl()} target="_blank" rel="noreferrer">WhatsApp</a></li>
          {instagramUrl && (
            <li><a href={instagramUrl} target="_blank" rel="noreferrer">Instagram</a></li>
          )}
        </ul>
      </nav>
      <p className="pie__legal">© {new Date().getFullYear()} Giulietta</p>
    </footer>
  );
}

// Botón flotante: siempre visible (en el celular es el único acceso a WhatsApp del encabezado).
export function BotonWhatsapp() {
  return (
    <a className="flotante" href={whatsappUrl()} target="_blank" rel="noreferrer" aria-label="Escribinos por WhatsApp">
      <Icono nombre="whatsapp" />
    </a>
  );
}

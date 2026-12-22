import { useState, type FormEvent } from 'react';
import { adminListarCarteras, ErrorApi, USAR_MOCK, type CarteraAdmin } from '../../lib/api';
import { enlace } from '../../lib/ruta';
import { Logo } from '../ui/Logo';
import { FormCartera } from './FormCartera';
import { ListaAdmin } from './ListaAdmin';
import './admin.css';

// Panel de administración (#/admin). La clave es la ADMIN_API_KEY del backend:
// se guarda solo mientras la pestaña esté abierta (sessionStorage).
const CLAVE_SESION = 'giulietta-admin-clave';

export default function Admin() {
  const [clave, setClave] = useState(() => sessionStorage.getItem(CLAVE_SESION) ?? '');
  const [aviso, setAviso] = useState('');

  const entrar = (nueva: string) => {
    sessionStorage.setItem(CLAVE_SESION, nueva);
    setAviso('');
    setClave(nueva);
  };
  const salir = (motivo = '') => {
    sessionStorage.removeItem(CLAVE_SESION);
    setAviso(motivo);
    setClave('');
  };

  return (
    <div className="admin">
      <header className="admin__barra">
        <a href={enlace.inicio} className="admin__logo" aria-label="Ir a la web">
          <Logo decorativo />
        </a>
        <span className="admin__titulo">Panel</span>
        <nav className="admin__acciones" aria-label="Panel">
          <a href={enlace.inicio}>Ver la web</a>
          {clave && (
            <button type="button" onClick={() => salir()}>
              Salir
            </button>
          )}
        </nav>
      </header>
      {USAR_MOCK && (
        <p className="admin__modo">
          Modo de prueba sin backend: cualquier clave entra y los cambios se guardan solo en este navegador.
        </p>
      )}
      {clave ? <Panel clave={clave} onClaveInvalida={() => salir('La clave dejó de ser válida. Ingresala de nuevo.')} /> : <Ingreso aviso={aviso} onEntrar={entrar} />}
    </div>
  );
}

function Ingreso({ aviso, onEntrar }: { aviso: string; onEntrar: (clave: string) => void }) {
  const [valor, setValor] = useState('');
  const [error, setError] = useState(aviso);
  const [probando, setProbando] = useState(false);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const clave = valor.trim();
    if (!clave) return setError('Escribí la clave.');
    setProbando(true);
    setError('');
    try {
      // Se prueba la clave pidiendo la lista: si el backend la rechaza, no se entra.
      await adminListarCarteras(clave);
      onEntrar(clave);
    } catch (err) {
      setError(err instanceof ErrorApi && err.status === 401 ? 'La clave no es correcta.' : err instanceof Error ? err.message : 'No se pudo entrar.');
    } finally {
      setProbando(false);
    }
  };

  return (
    <main className="admin__ingreso">
      <form className="admin-tarjeta" onSubmit={enviar} noValidate>
        <h1 className="admin__h1">Entrar al panel</h1>
        <p className="admin__ayuda">Desde acá cargás y editás las carteras de la web.</p>
        <label className="campo">
          <span className="campo__nombre">Clave de administración</span>
          <input
            type="password"
            autoComplete="current-password"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'ingreso-error' : undefined}
            autoFocus
          />
        </label>
        {error && (
          <p id="ingreso-error" className="campo__error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="admin-boton admin-boton--lleno" disabled={probando}>
          {probando ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </main>
  );
}

function Panel({ clave, onClaveInvalida }: { clave: string; onClaveInvalida: () => void }) {
  // null: lista · 'nueva': formulario vacío · cartera: editando.
  const [editando, setEditando] = useState<CarteraAdmin | 'nueva' | null>(null);
  const [aviso, setAviso] = useState('');

  const terminar = (mensaje: string) => {
    setEditando(null);
    setAviso(mensaje);
    window.scrollTo(0, 0);
  };

  return (
    <main className="admin__contenido">
      <p className="admin__aviso" role="status" aria-live="polite">
        {aviso}
      </p>
      {editando ? (
        <FormCartera
          clave={clave}
          cartera={editando === 'nueva' ? null : editando}
          onListo={terminar}
          onCancelar={() => setEditando(null)}
          onClaveInvalida={onClaveInvalida}
        />
      ) : (
        <ListaAdmin
          clave={clave}
          onNueva={() => {
            setAviso('');
            setEditando('nueva');
          }}
          onEditar={(c) => {
            setAviso('');
            setEditando(c);
          }}
          onAviso={setAviso}
          onClaveInvalida={onClaveInvalida}
        />
      )}
    </main>
  );
}

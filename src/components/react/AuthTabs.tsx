import { useState, type FormEvent } from 'react';

type Tab = 'login' | 'registro';

/**
 * Login / Registro. Sin backend: el submit sólo valida en cliente y navega.
 * El registro muestra la pantalla "Verifica tu correo" (envío simulado).
 *
 * Se monta con `client:only` porque la pestaña inicial depende de la query
 * string (`/login?registro=1`, que es a donde apunta el QR del local) y en un
 * build estático esa query no existe hasta que la página corre en el navegador.
 *
 * → Conectar: POST /api/auth/login y POST /api/auth/register en `submit()`.
 */
export default function AuthTabs() {
  const [tab, setTab] = useState<Tab>(() =>
    new URLSearchParams(window.location.search).has('registro') ? 'registro' : 'login'
  );
  const [registered, setRegistered] = useState<string | null>(null);
  const [error, setError] = useState('');

  if (registered) {
    return <VerifyEmail email={registered} onBack={() => setRegistered(null)} />;
  }

  function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const identifier = String(data.get('identifier') ?? '').trim();
    const password = String(data.get('password') ?? '');

    if (!identifier || !password) {
      setError('Completa ambos campos para continuar.');
      return;
    }
    // → POST /api/auth/login
    window.location.href = '/app';
  }

  function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get('name') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const phone = String(data.get('phone') ?? '').trim();
    const password = String(data.get('password') ?? '');

    if (!name || !email || !phone || !password) {
      setError('Nombre, correo, celular y contraseña son obligatorios.');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    // → POST /api/auth/register + envío del correo de verificación
    setError('');
    setRegistered(email);
  }

  return (
    <div className="w-full">
      {/* Pestañas */}
      <div className="mb-6 grid grid-cols-2 gap-1 rounded-lg border border-line bg-surface-2 p-1">
        {(['login', 'registro'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setTab(t);
              setError('');
            }}
            aria-pressed={tab === t}
            className={`rounded-md px-3 py-2 text-sm font-semibold transition-colors ${
              tab === t ? 'bg-primary text-white' : 'text-muted hover:text-ink'
            }`}
          >
            {t === 'login' ? 'Iniciar sesión' : 'Registrarme'}
          </button>
        ))}
      </div>

      {error && (
        <p className="mb-4 rounded-lg border border-primary/40 bg-primary-soft px-3 py-2 text-sm text-primary">
          {error}
        </p>
      )}

      {tab === 'login' ? (
        <form onSubmit={handleLogin} className="space-y-4" noValidate>
          <div>
            <label className="label" htmlFor="identifier">
              Correo o celular
            </label>
            <input
              id="identifier"
              name="identifier"
              className="input"
              placeholder="tucorreo@gmail.com"
              autoComplete="username"
            />
          </div>

          <div>
            <label className="label" htmlFor="password">
              Contraseña
            </label>
            <input
              id="password"
              name="password"
              type="password"
              className="input"
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>

          <button type="submit" className="btn-primary w-full py-3">
            Entrar
          </button>

          <p className="text-center">
            <a href="/login" className="text-sm text-accent hover:underline">
              ¿Olvidaste tu contraseña?
            </a>
          </p>
        </form>
      ) : (
        <form onSubmit={handleRegister} className="space-y-4" noValidate>
          <div>
            <label className="label" htmlFor="name">
              Nombre completo
            </label>
            <input id="name" name="name" className="input" placeholder="Tu nombre y apellido" />
          </div>

          <div>
            <label className="label" htmlFor="reg-email">
              Correo
            </label>
            <input
              id="reg-email"
              name="email"
              type="email"
              className="input"
              placeholder="tucorreo@gmail.com"
            />
          </div>

          <div>
            <label className="label" htmlFor="phone">
              Celular
            </label>
            <input id="phone" name="phone" className="input" placeholder="+57 300 000 0000" />
          </div>

          <div>
            <label className="label" htmlFor="reg-password">
              Contraseña
            </label>
            <input
              id="reg-password"
              name="password"
              type="password"
              className="input"
              placeholder="Mínimo 6 caracteres"
              autoComplete="new-password"
            />
          </div>

          <div>
            <label className="label" htmlFor="address">
              Dirección <span className="normal-case text-dim">(opcional)</span>
            </label>
            <input id="address" name="address" className="input" placeholder="Calle, número, barrio" />
          </div>

          <button type="submit" className="btn-primary w-full py-3">
            Crear mi cuenta
          </button>

          <p className="text-center text-xs leading-relaxed text-dim">
            Al registrarte aceptas participar en los sorteos del período vigente.
          </p>
        </form>
      )}
    </div>
  );
}

function VerifyEmail({ email, onBack }: { email: string; onBack: () => void }) {
  return (
    <div className="animate-pop text-center">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-accent-soft text-accent">
        <svg
          width="30"
          height="30"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3.5 7 8.5 6 8.5-6" />
        </svg>
      </div>

      <h2 className="mt-5 font-display text-3xl leading-none tracking-wide text-ink">
        VERIFICA TU CORREO
      </h2>

      <p className="mt-3 text-sm leading-relaxed text-muted">
        Te enviamos un enlace de verificación a
        <br />
        <strong className="text-ink">{email}</strong>
      </p>

      <p className="mt-2 text-xs text-dim">
        Ábrelo desde tu celular para activar la cuenta. Revisa también la carpeta de spam.
      </p>

      <div className="mt-7 space-y-3">
        <a href="/app" className="btn-primary w-full py-3">
          Ya verifiqué, entrar
        </a>
        <button type="button" onClick={onBack} className="btn-ghost w-full py-3">
          Usar otro correo
        </button>
      </div>
    </div>
  );
}

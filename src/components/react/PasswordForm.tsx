import { useState, type FormEvent } from 'react';

/**
 * Cambio de contraseña. Sólo valida en cliente.
 * → Conectar: POST /api/me/password dentro de `handleSubmit`.
 */
export default function PasswordForm() {
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    const current = String(data.get('current') ?? '');
    const next = String(data.get('next') ?? '');
    const confirm = String(data.get('confirm') ?? '');

    if (!current || !next || !confirm) {
      setError('Completa los tres campos.');
      setDone(false);
      return;
    }
    if (next.length < 6) {
      setError('La nueva contraseña debe tener al menos 6 caracteres.');
      setDone(false);
      return;
    }
    if (next !== confirm) {
      setError('La confirmación no coincide con la nueva contraseña.');
      setDone(false);
      return;
    }
    if (next === current) {
      setError('La nueva contraseña debe ser distinta a la actual.');
      setDone(false);
      return;
    }

    setError('');
    setDone(true);
    form.reset();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {error && (
        <p className="rounded-lg border border-primary/40 bg-primary-soft px-3 py-2.5 text-sm text-primary">
          {error}
        </p>
      )}

      {done && (
        <p className="animate-pop rounded-lg border border-accent/40 bg-accent-soft px-3 py-2.5 text-sm text-accent">
          Contraseña actualizada.
        </p>
      )}

      <div>
        <label className="label" htmlFor="current">
          Contraseña actual
        </label>
        <input
          id="current"
          name="current"
          type="password"
          className="input"
          placeholder="••••••••"
          autoComplete="current-password"
        />
      </div>

      <div>
        <label className="label" htmlFor="next">
          Nueva contraseña
        </label>
        <input
          id="next"
          name="next"
          type="password"
          className="input"
          placeholder="Mínimo 6 caracteres"
          autoComplete="new-password"
        />
      </div>

      <div>
        <label className="label" htmlFor="confirm">
          Confirmar nueva contraseña
        </label>
        <input
          id="confirm"
          name="confirm"
          type="password"
          className="input"
          placeholder="Repite la contraseña"
          autoComplete="new-password"
        />
      </div>

      <button type="submit" className="btn-primary w-full py-3">
        Actualizar contraseña
      </button>
    </form>
  );
}

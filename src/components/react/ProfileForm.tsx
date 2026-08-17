import { useState, type FormEvent } from 'react';
import { CURRENT_USER_ID } from '@/lib/store';
import { useStore } from '@/lib/useStore';
import { updateUser } from '@/lib/users.service';
import { initials } from '@/lib/format';

/**
 * Edición del perfil del cliente. Escribe en el store en memoria.
 * → Conectar: PATCH /api/me dentro de `handleSubmit`.
 */
export default function ProfileForm() {
  const users = useStore((s) => s.users);
  const user = users.find((u) => u.id === CURRENT_USER_ID);
  const [saved, setSaved] = useState(false);

  if (!user) return <p className="text-sm text-muted">No se encontró el usuario.</p>;

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);

    updateUser(CURRENT_USER_ID, {
      name: String(data.get('name') ?? '').trim(),
      email: String(data.get('email') ?? '').trim(),
      phone: String(data.get('phone') ?? '').trim(),
      address: String(data.get('address') ?? '').trim() || undefined,
    });

    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex flex-col items-center">
        <div className="grid h-20 w-20 place-items-center rounded-full bg-brand font-display text-3xl leading-none tracking-wide text-white">
          {initials(user.name)}
        </div>
        <p className="mt-3 text-sm font-semibold text-ink">{user.name}</p>
        <p className="text-xs text-dim">Miembro desde {user.joinedAt}</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="label" htmlFor="p-name">
            Nombre completo
          </label>
          {/* key fuerza el remount cuando el store cambia por fuera del form */}
          <input id="p-name" name="name" className="input" defaultValue={user.name} key={`n${user.name}`} />
        </div>

        <div>
          <label className="label" htmlFor="p-email">
            Correo
          </label>
          <input
            id="p-email"
            name="email"
            type="email"
            className="input"
            defaultValue={user.email}
            key={`e${user.email}`}
          />
        </div>

        <div>
          <label className="label" htmlFor="p-phone">
            Celular
          </label>
          <input id="p-phone" name="phone" className="input" defaultValue={user.phone} key={`t${user.phone}`} />
        </div>

        <div>
          <label className="label" htmlFor="p-address">
            Dirección <span className="normal-case text-dim">(opcional)</span>
          </label>
          <input
            id="p-address"
            name="address"
            className="input"
            defaultValue={user.address ?? ''}
            placeholder="Calle, número, barrio"
            key={`a${user.address ?? ''}`}
          />
        </div>
      </div>

      <button type="submit" className="btn-primary w-full py-3">
        Guardar cambios
      </button>

      {saved && (
        <p className="animate-pop rounded-lg border border-accent/40 bg-accent-soft px-3 py-2.5 text-center text-sm text-accent">
          Perfil actualizado.
        </p>
      )}
    </form>
  );
}

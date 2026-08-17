import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { useStore } from '@/lib/useStore';
import { assignPoints } from '@/lib/users.service';
import { formatNumber, initials } from '@/lib/format';
import type { User } from '@/types';

/**
 * Tabla de usuarios con buscador y asignación manual de puntos.
 * → Conectar: GET /api/users y POST /api/users/:id/points vía `users.service`.
 */
export default function UsersTable() {
  const users = useStore((s) => s.users);
  const [query, setQuery] = useState('');
  const [target, setTarget] = useState<User | null>(null);
  const [toast, setToast] = useState('');
  const [scanning, setScanning] = useState(false);

  const filtered = useMemo(() => {
    const q = normalize(query);
    const list = q
      ? users.filter((u) => [u.name, u.email, u.phone].some((f) => normalize(f).includes(q)))
      : users;
    return [...list].sort((a, b) => b.monthPoints - a.monthPoints);
  }, [users, query]);

  function notify(message: string) {
    setToast(message);
    setTimeout(() => setToast(''), 3000);
  }

  return (
    <div>
      {/* Barra de acciones: buscador arriba y botones al 50% en móvil */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative sm:min-w-[220px] sm:flex-1">
          <svg
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-dim"
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            className="input pl-9"
            placeholder="Buscar por nombre, correo o celular…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Buscar usuario"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:flex sm:gap-3">
          <button type="button" className="btn-ghost" onClick={() => setScanning(true)}>
            Escanear código
          </button>

          <button
            type="button"
            className="btn-primary"
            onClick={() => setTarget(filtered[0] ?? users[0] ?? null)}
            disabled={users.length === 0}
          >
            Asignar puntos
          </button>
        </div>
      </div>

      {toast && (
        <p className="mb-4 animate-pop rounded-lg border border-accent/40 bg-accent-soft px-4 py-2.5 text-sm text-accent">
          {toast}
        </p>
      )}

      {/* Tabla (escritorio) */}
      <div className="card hidden overflow-x-auto md:block">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-dim">
              <th className="px-5 py-3.5 font-medium">Usuario</th>
              <th className="px-5 py-3.5 font-medium">Contacto</th>
              <th className="px-5 py-3.5 text-right font-medium">Puntos del mes</th>
              <th className="px-5 py-3.5 text-right font-medium">Puntos totales</th>
              <th className="px-5 py-3.5 text-right font-medium">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((user) => (
              <tr key={user.id} className="transition-colors hover:bg-surface-2/60">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface-2 text-[11px] font-bold text-muted">
                      {initials(user.name)}
                    </span>
                    <span className="font-medium text-ink">{user.name}</span>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-muted">
                  <div className="truncate">{user.email}</div>
                  <div className="text-xs text-dim">{user.phone}</div>
                </td>
                <td className="px-5 py-3.5 text-right font-display text-xl leading-none tracking-wide text-accent">
                  {formatNumber(user.monthPoints)}
                </td>
                <td className="px-5 py-3.5 text-right text-muted">
                  {formatNumber(user.totalPoints)}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => setTarget(user)}
                    className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-accent hover:text-accent"
                  >
                    + Puntos
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <p className="px-5 py-10 text-center text-sm text-muted">
            Ningún usuario coincide con “{query}”.
          </p>
        )}
      </div>

      {/* Tarjetas (móvil) */}
      <div className="space-y-3 md:hidden">
        {filtered.map((user) => (
          <div key={user.id} className="card p-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface-2 text-xs font-bold text-muted">
                {initials(user.name)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                <p className="truncate text-xs text-dim">{user.phone}</p>
              </div>
              <div className="text-right">
                <p className="font-display text-xl leading-none tracking-wide text-accent">
                  {formatNumber(user.monthPoints)}
                </p>
                <p className="text-[10px] uppercase text-dim">pts mes</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setTarget(user)}
              className="btn-ghost mt-3 w-full"
            >
              Asignar puntos
            </button>
          </div>
        ))}

        {filtered.length === 0 && (
          <p className="card p-8 text-center text-sm text-muted">
            Ningún usuario coincide con “{query}”.
          </p>
        )}
      </div>

      {target && (
        <AssignPointsModal
          user={target}
          users={users}
          onPick={setTarget}
          onClose={() => setTarget(null)}
          onDone={notify}
        />
      )}

      {scanning && <ScanModal onClose={() => setScanning(false)} />}
    </div>
  );
}

function AssignPointsModal({
  user,
  users,
  onPick,
  onClose,
  onDone,
}: {
  user: User;
  users: User[];
  onPick: (u: User) => void;
  onClose: () => void;
  onDone: (msg: string) => void;
}) {
  const [error, setError] = useState('');

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const points = Number(data.get('points'));
    const product = String(data.get('product') ?? '');

    if (!Number.isFinite(points) || points <= 0) {
      setError('Ingresa una cantidad de puntos mayor a cero.');
      return;
    }

    assignPoints(user.id, Math.round(points), product);
    onDone(`Asignaste ${Math.round(points)} puntos a ${user.name}.`);
    onClose();
  }

  return (
    <Modal title="Asignar puntos" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && (
          <p className="rounded-lg border border-primary/40 bg-primary-soft px-3 py-2 text-sm text-primary">
            {error}
          </p>
        )}

        <div>
          <label className="label" htmlFor="ap-user">
            Usuario
          </label>
          <select
            id="ap-user"
            className="input"
            value={user.id}
            onChange={(e) => {
              const next = users.find((u) => u.id === e.target.value);
              if (next) onPick(next);
            }}
          >
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} — {u.phone}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-dim">
            Tiene {formatNumber(user.monthPoints)} puntos este mes.
          </p>
        </div>

        <div>
          <label className="label" htmlFor="ap-product">
            Producto comprado
          </label>
          <input
            id="ap-product"
            name="product"
            className="input"
            placeholder="Salchipapa personal"
            defaultValue="Compra en local"
          />
        </div>

        <div>
          <label className="label" htmlFor="ap-points">
            Puntos a sumar
          </label>
          <input
            id="ap-points"
            name="points"
            type="number"
            min="1"
            className="input"
            placeholder="35"
            autoFocus
          />
        </div>

        <div className="flex gap-3 pt-1">
          <button type="button" onClick={onClose} className="btn-ghost flex-1">
            Cancelar
          </button>
          <button type="submit" className="btn-primary flex-1">
            Sumar puntos
          </button>
        </div>
      </form>
    </Modal>
  );
}

/**
 * Placeholder del escáner. La cámara real (getUserMedia + un decodificador
 * como `jsQR`) entra aquí cuando exista el backend que resuelva el código.
 */
function ScanModal({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="Escanear código" onClose={onClose}>
      <div className="grid aspect-square w-full place-items-center rounded-xl border-2 border-dashed border-line bg-surface-2">
        <div className="px-6 text-center">
          <svg
            className="mx-auto text-dim"
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M3 12h18" />
          </svg>
          <p className="mt-3 text-sm text-muted">Apunta la cámara al código del cliente.</p>
          <p className="mt-1.5 text-xs text-dim">
            La cámara se activa cuando se conecte el backend. Por ahora busca al cliente por
            nombre o celular.
          </p>
        </div>
      </div>

      <button type="button" onClick={onClose} className="btn-ghost mt-4 w-full">
        Cerrar
      </button>
    </Modal>
  );
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  // Bloquea el scroll del fondo mientras el modal está abierto.
  useEffect(() => {
    document.body.classList.add('overflow-hidden');
    return () => document.body.classList.remove('overflow-hidden');
  }, []);

  return (
    /*
      En móvil el modal se ancla abajo y puede scrollear: centrado con el
      teclado abierto dejaba el botón de guardar fuera de pantalla.
    */
    <div
      className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto overscroll-contain bg-black/70 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="my-auto w-full max-w-md animate-pop rounded-t-2xl border border-line bg-surface p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-card sm:rounded-xl sm:pb-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl leading-none tracking-wide text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-muted hover:text-ink"
            aria-label="Cerrar"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim();
}

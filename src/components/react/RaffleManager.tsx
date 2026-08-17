import { useRef, useState, type FormEvent } from 'react';
import { useStore } from '@/lib/useStore';
import { createRaffle, deleteRaffle, updateRaffle } from '@/lib/raffles.service';
import { formatDate, formatNumber } from '@/lib/format';
import type { PeriodType, Raffle, RaffleStatus } from '@/types';

const STATUS_STYLES: Record<RaffleStatus, string> = {
  activo: 'bg-accent-soft text-accent',
  programado: 'bg-surface-2 text-muted',
  finalizado: 'bg-primary-soft text-primary',
};

/** CRUD de sorteos sobre el store en memoria. */
export default function RaffleManager() {
  const raffles = useStore((s) => s.raffles);
  const prizes = useStore((s) => s.prizes);
  const users = useStore((s) => s.users);
  const [toast, setToast] = useState('');
  const formRef = useRef<HTMLFormElement>(null);

  const eligible = users.filter((u) => u.monthPoints > 0);
  const sorted = [...raffles].sort((a, b) => +new Date(b.date) - +new Date(a.date));

  function notify(message: string) {
    setToast(message);
    setTimeout(() => setToast(''), 3000);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);

    const name = String(data.get('name') ?? '').trim();
    const prizeId = String(data.get('prizeId') ?? '');
    const date = String(data.get('date') ?? '');
    const period = String(data.get('period') ?? 'mensual') as PeriodType;
    const status = String(data.get('status') ?? 'programado') as RaffleStatus;

    if (!name || !date || !prizeId) {
      notify('Nombre, premio y fecha son obligatorios.');
      return;
    }

    createRaffle({ name, prizeId, date, period, status });
    notify(`Sorteo "${name}" creado.`);
    formRef.current?.reset();
  }

  function handleDelete(raffle: Raffle) {
    if (!window.confirm(`¿Eliminar el sorteo "${raffle.name}"?`)) return;
    deleteRaffle(raffle.id);
    notify(`Sorteo "${raffle.name}" eliminado.`);
  }

  function prizeTitle(id: string) {
    return prizes.find((p) => p.id === id)?.title ?? 'Premio eliminado';
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)] lg:items-start">
      {/* ─── Formulario ─────────────────────────────────────────────────── */}
      <form ref={formRef} onSubmit={handleSubmit} className="card p-4 sm:p-5 lg:sticky lg:top-6">
        <h2 className="mb-5 font-display text-2xl leading-none tracking-wide text-ink">
          NUEVO SORTEO
        </h2>

        <div className="space-y-4">
          <div>
            <label className="label" htmlFor="r-name">
              Nombre del sorteo
            </label>
            <input
              id="r-name"
              name="name"
              className="input"
              placeholder="Sorteo de Septiembre"
            />
          </div>

          <div>
            <label className="label" htmlFor="r-prize">
              Premio
            </label>
            <select id="r-prize" name="prizeId" className="input" defaultValue="">
              <option value="" disabled>
                Elige un premio…
              </option>
              {prizes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>

          {/* Apilado en móvil: un input `date` no cabe en media columna de 360px */}
          <div className="grid gap-4 xs:grid-cols-2 xs:gap-3">
            <div>
              <label className="label" htmlFor="r-date">
                Fecha
              </label>
              <input id="r-date" name="date" type="date" className="input" />
            </div>
            <div>
              <label className="label" htmlFor="r-period">
                Período
              </label>
              <select id="r-period" name="period" className="input" defaultValue="mensual">
                <option value="mensual">Mensual</option>
                <option value="quincenal">Quincenal</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label" htmlFor="r-status">
              Estado inicial
            </label>
            <select id="r-status" name="status" className="input" defaultValue="programado">
              <option value="programado">Programado</option>
              <option value="activo">Activo</option>
            </select>
          </div>

          {/* Elegibilidad: no es configurable, es automática por diseño */}
          <div className="rounded-lg border border-line bg-surface-2 p-3.5">
            <p className="text-xs font-semibold text-ink">Elegibilidad automática</p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">
              Participan todos los usuarios con puntos en el período. Ahora mismo son{' '}
              <strong className="text-accent">{eligible.length} personas</strong> (
              {formatNumber(eligible.reduce((s, u) => s + u.monthPoints, 0))} puntos en total).
            </p>
          </div>

          <button type="submit" className="btn-primary w-full">
            Crear sorteo
          </button>
        </div>
      </form>

      {/* ─── Lista ──────────────────────────────────────────────────────── */}
      <div>
        {toast && (
          <p className="mb-4 animate-pop rounded-lg border border-accent/40 bg-accent-soft px-4 py-2.5 text-sm text-accent">
            {toast}
          </p>
        )}

        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="font-display text-2xl leading-none tracking-wide text-ink">SORTEOS</h2>
          <span className="text-xs text-dim">{raffles.length} en total</span>
        </div>

        <div className="space-y-3">
          {sorted.map((raffle) => (
            <article key={raffle.id} className="card p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display text-xl leading-tight tracking-wide text-ink">
                    {raffle.name}
                  </h3>
                  <p className="mt-1 text-sm text-muted">{prizeTitle(raffle.prizeId)}</p>
                  <p className="mt-1 text-xs text-dim">
                    {formatDate(raffle.date)} · {raffle.period}
                    {raffle.participantIds && ` · ${raffle.participantIds.length} participantes`}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${STATUS_STYLES[raffle.status]}`}
                >
                  {raffle.status}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {raffle.status !== 'finalizado' && (
                  <>
                    <select
                      value={raffle.status}
                      onChange={(e) =>
                        updateRaffle(raffle.id, { status: e.target.value as RaffleStatus })
                      }
                      className="min-h-11 rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-xs text-muted sm:min-h-0"
                      aria-label={`Estado de ${raffle.name}`}
                    >
                      <option value="programado">Programado</option>
                      <option value="activo">Activo</option>
                    </select>

                    <a href="/admin/ruleta" className="btn-ghost px-3 py-1.5 text-xs">
                      Sortear
                    </a>
                  </>
                )}

                {raffle.status === 'finalizado' && (
                  <a href="/admin/resultados" className="btn-ghost px-3 py-1.5 text-xs">
                    Ver resultado
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => handleDelete(raffle)}
                  className="min-h-11 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-primary hover:text-primary sm:min-h-0"
                >
                  Eliminar
                </button>
              </div>
            </article>
          ))}
        </div>

        {raffles.length === 0 && (
          <p className="card p-10 text-center text-sm text-muted">
            No hay sorteos. Crea el primero con el formulario.
          </p>
        )}
      </div>
    </div>
  );
}

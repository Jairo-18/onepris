import { useMemo, useState } from 'react';
import { useStore } from '@/lib/useStore';
import { updateRaffle } from '@/lib/raffles.service';
import { formatDate, formatNumber, initials } from '@/lib/format';

/**
 * Resultados del sorteo finalizado más reciente.
 *
 * "Volver a sortear" reabre el sorteo (lo deja `activo`, borra ganador y
 * participantes) y manda a la ruleta, que es donde se define el ganador.
 */
export default function ResultsPanel() {
  const raffles = useStore((s) => s.raffles);
  const users = useStore((s) => s.users);
  const prizes = useStore((s) => s.prizes);
  const [pickedId, setPickedId] = useState<string | null>(null);

  const finished = useMemo(
    () =>
      raffles
        .filter((r) => r.status === 'finalizado')
        .sort((a, b) => +new Date(b.date) - +new Date(a.date)),
    [raffles]
  );

  const raffle = finished.find((r) => r.id === pickedId) ?? finished[0];

  if (!raffle) {
    return (
      <div className="card p-10 text-center">
        <p className="text-sm text-muted">Todavía no hay sorteos finalizados.</p>
        <a href="/admin/ruleta" className="btn-primary mt-5">
          Ir a la ruleta
        </a>
      </div>
    );
  }

  const winner = users.find((u) => u.id === raffle.winnerId);
  const prize = prizes.find((p) => p.id === raffle.prizeId);
  const participants = (raffle.participantIds ?? [])
    .map((id) => users.find((u) => u.id === id))
    .filter((u): u is NonNullable<typeof u> => Boolean(u))
    .sort((a, b) => b.monthPoints - a.monthPoints);

  function respin() {
    if (!window.confirm(`¿Volver a sortear "${raffle.name}"? Se borrará el ganador actual.`)) {
      return;
    }
    updateRaffle(raffle.id, {
      status: 'activo',
      winnerId: undefined,
      participantIds: undefined,
    });
    window.location.href = '/admin/ruleta';
  }

  return (
    <div className="space-y-6">
      {/* Selector cuando hay varios sorteos finalizados */}
      {finished.length > 1 && (
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs uppercase tracking-wide text-muted" htmlFor="res-pick">
            Sorteo
          </label>
          <select
            id="res-pick"
            className="input max-w-sm"
            value={raffle.id}
            onChange={(e) => setPickedId(e.target.value)}
          >
            {finished.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} — {formatDate(r.date)}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        {/* ─── Ganador ──────────────────────────────────────────────────── */}
        <section className="animate-pop overflow-hidden rounded-2xl bg-brand p-5 text-white shadow-glow sm:p-8 lg:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] opacity-90">
            {raffle.name}
          </p>

          {winner ? (
            <>
              <div className="mt-6 flex flex-col items-center text-center">
                <div className="grid h-20 w-20 place-items-center rounded-full bg-black/25 font-display text-3xl leading-none tracking-wide sm:h-24 sm:w-24 sm:text-4xl">
                  {initials(winner.name)}
                </div>

                <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] opacity-90">
                  Ganador
                </p>
                {/* Un nombre largo a 48px se salía de la tarjeta en un móvil angosto */}
                <h2 className="mt-1 font-display text-4xl leading-none tracking-wide [overflow-wrap:anywhere] xs:text-5xl sm:text-6xl">
                  {winner.name}
                </h2>

                <p className="mt-4 text-sm opacity-90">{prize?.title ?? 'Premio por definir'}</p>
              </div>

              {/* El celular iba con `truncate` y en móvil se leía "+57 300…" */}
              <dl className="mt-8 grid grid-cols-3 gap-2 border-t border-white/25 pt-5 text-center sm:gap-3">
                <div>
                  <dt className="text-[10px] uppercase tracking-wide opacity-80">Puntos</dt>
                  <dd className="mt-1 font-display text-2xl leading-none tracking-wide">
                    {formatNumber(winner.monthPoints)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase tracking-wide opacity-80">Celular</dt>
                  <dd className="mt-1 text-xs font-medium leading-snug">{winner.phone}</dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase tracking-wide opacity-80">Sorteado</dt>
                  <dd className="mt-1 text-xs font-medium leading-snug">
                    {formatDate(raffle.date)}
                  </dd>
                </div>
              </dl>

              <p className="mt-4 text-center text-xs opacity-80 [overflow-wrap:anywhere]">
                {winner.email}
              </p>
            </>
          ) : (
            <p className="mt-6 text-center text-sm opacity-90">
              Este sorteo está finalizado pero no tiene ganador registrado.
            </p>
          )}
        </section>

        {/* ─── Participantes + acciones ─────────────────────────────────── */}
        <div className="space-y-4">
          <button type="button" onClick={respin} className="btn-ghost w-full py-3">
            Volver a sortear
          </button>

          <section className="card">
            <div className="border-b border-line px-5 py-3.5">
              <h3 className="text-sm font-semibold text-ink">
                Participantes ({participants.length})
              </h3>
            </div>

            <ul className="max-h-[440px] divide-y divide-line overflow-y-auto">
              {participants.map((p) => (
                <li
                  key={p.id}
                  className={`flex items-center gap-3 px-5 py-3 ${
                    p.id === winner?.id ? 'bg-accent-soft' : ''
                  }`}
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface-2 text-[10px] font-bold text-muted">
                    {initials(p.name)}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm text-ink">
                    {p.name}
                    {p.id === winner?.id && (
                      <span className="ml-1.5 text-[11px] font-semibold text-accent">ganador</span>
                    )}
                  </span>
                  <span className="shrink-0 text-xs text-dim">
                    {formatNumber(p.monthPoints)}
                  </span>
                </li>
              ))}
            </ul>

            {participants.length === 0 && (
              <p className="px-5 py-8 text-center text-sm text-muted">
                No se guardó la lista de participantes de este sorteo.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

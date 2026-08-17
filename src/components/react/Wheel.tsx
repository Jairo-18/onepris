import { useMemo, useRef, useState } from 'react';
import { useStore } from '@/lib/useStore';
import { finishRaffle, getRafflePrizeTitle } from '@/lib/raffles.service';
import { formatNumber, shortName } from '@/lib/format';
import type { PeriodType, Raffle, User } from '@/types';

const SIZE = 460; // viewBox cuadrado
const R = SIZE / 2;
const HUB = 58; // radio del logo central
const SPIN_MS = 5200;
const TURNS = 7; // vueltas completas antes de frenar

/**
 * Ruleta de premios.
 *
 * Elegibilidad automática: participa todo usuario con puntos en el período.
 * El giro es una rotación CSS con easing; el ángulo final se calcula para que
 * el segmento ganador quede exactamente bajo la flecha superior, así que lo que
 * se ve coincide siempre con el ganador anunciado.
 */
export default function Wheel() {
  const users = useStore((s) => s.users);
  const raffles = useStore((s) => s.raffles);

  const [period, setPeriod] = useState<PeriodType>('mensual');
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<User | null>(null);
  const rotationRef = useRef(0);
  const [rotation, setRotation] = useState(0);

  const participants = useMemo(
    () => users.filter((u) => u.monthPoints > 0).sort((a, b) => b.monthPoints - a.monthPoints),
    [users]
  );

  /** Sorteo abierto del período seleccionado — es el que se cierra al girar. */
  const raffle: Raffle | undefined = useMemo(
    () => raffles.find((r) => r.period === period && r.status !== 'finalizado'),
    [raffles, period]
  );

  const n = participants.length;
  const step = n > 0 ? 360 / n : 360;

  function spin() {
    if (spinning || n === 0) return;

    setSpinning(true);
    setWinner(null);

    const index = Math.floor(Math.random() * n);

    // Ángulo que deja el centro del segmento `index` bajo la flecha (arriba).
    const target = (360 - (index + 0.5) * step) % 360;
    const current = ((rotationRef.current % 360) + 360) % 360;
    const delta = (target - current + 360) % 360;
    const next = rotationRef.current + TURNS * 360 + delta;

    rotationRef.current = next;
    setRotation(next);

    window.setTimeout(() => {
      const won = participants[index];
      setWinner(won);
      setSpinning(false);

      // Persistir el resultado sólo si hay un sorteo abierto para el período.
      if (raffle) {
        finishRaffle(
          raffle.id,
          won.id,
          participants.map((p) => p.id)
        );
      }
    }, SPIN_MS);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
      {/* ─── Ruleta ─────────────────────────────────────────────────────── */}
      <div className="flex flex-col items-center">
        {/* Selector de período */}
        <div className="mb-6 grid w-full max-w-xs grid-cols-2 gap-1 rounded-lg border border-line bg-surface-2 p-1 sm:inline-grid sm:w-auto">
          {(['mensual', 'quincenal'] as const).map((p) => (
            <button
              key={p}
              type="button"
              disabled={spinning}
              onClick={() => {
                setPeriod(p);
                setWinner(null);
              }}
              aria-pressed={period === p}
              className={`rounded-md px-5 py-2 text-sm font-semibold capitalize transition-colors disabled:opacity-50 ${
                period === p ? 'bg-primary text-white' : 'text-muted hover:text-ink'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="relative w-full max-w-[460px]">
          {/* Flecha indicadora */}
          <div
            className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1"
            aria-hidden="true"
          >
            <svg width="34" height="30" viewBox="0 0 34 30">
              <path d="M17 30 3 2h28z" fill="#f2941f" stroke="#0b0a09" strokeWidth="2.5" />
            </svg>
          </div>

          <svg
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            className="w-full drop-shadow-[0_10px_40px_rgba(224,57,44,.28)]"
            role="img"
            aria-label={`Ruleta con ${n} participantes`}
          >
            {/* Aro exterior */}
            <circle cx={R} cy={R} r={R - 3} fill="#141210" stroke="#e0392c" strokeWidth="5" />

            <g
              style={{
                transform: `rotate(${rotation}deg)`,
                transformOrigin: '50% 50%',
                transition: spinning
                  ? `transform ${SPIN_MS}ms cubic-bezier(.12,.78,.14,1)`
                  : 'none',
              }}
            >
              {n === 0 && (
                <circle cx={R} cy={R} r={R - 10} fill="#1c1815" />
              )}

              {n === 1 && (
                <>
                  <circle cx={R} cy={R} r={R - 10} fill="#e0392c" />
                  <text
                    x={R}
                    y={R - (R - 10) * 0.55}
                    textAnchor="middle"
                    fill="#fff"
                    fontSize="22"
                    fontWeight="600"
                  >
                    {shortName(participants[0].name)}
                  </text>
                </>
              )}

              {n > 1 &&
                participants.map((p, i) => {
                  const a0 = -90 + i * step;
                  const a1 = -90 + (i + 1) * step;
                  const mid = -90 + (i + 0.5) * step;
                  return (
                    <g key={p.id}>
                      <path
                        d={slicePath(a0, a1)}
                        fill={i % 2 === 0 ? '#e0392c' : '#f2941f'}
                        stroke="#0b0a09"
                        strokeWidth="1.5"
                      />
                      <text
                        x={R + (R - 10) * 0.63}
                        y={R}
                        transform={`rotate(${mid} ${R} ${R})`}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill={i % 2 === 0 ? '#fff' : '#1a1207'}
                        fontSize={n > 10 ? 16 : 19}
                        fontWeight="700"
                        style={{ pointerEvents: 'none' }}
                      >
                        {shortName(p.name, n > 10 ? 10 : 13)}
                      </text>
                    </g>
                  );
                })}
            </g>

            {/* Logo central — no gira */}
            <circle cx={R} cy={R} r={HUB + 5} fill="#0b0a09" stroke="#f2941f" strokeWidth="3" />
            <clipPath id="hub-clip">
              <circle cx={R} cy={R} r={HUB} />
            </clipPath>
            <image
              href="/logo.png"
              x={R - HUB}
              y={R - HUB}
              width={HUB * 2}
              height={HUB * 2}
              clipPath="url(#hub-clip)"
              preserveAspectRatio="xMidYMid slice"
            />
          </svg>
        </div>

        <button
          type="button"
          onClick={spin}
          disabled={spinning || n === 0}
          className="btn-primary mt-8 w-full max-w-xs px-8 py-4 font-display text-2xl tracking-widest disabled:opacity-40"
        >
          {spinning ? 'GIRANDO…' : 'GIRAR RULETA'}
        </button>

        {n === 0 && (
          <p className="mt-3 text-sm text-muted">
            Nadie tiene puntos en el período. Asigna puntos primero.
          </p>
        )}
      </div>

      {/* ─── Panel lateral ──────────────────────────────────────────────── */}
      <div className="space-y-6">
        {winner ? (
          <section className="animate-pop overflow-hidden rounded-xl bg-brand p-6 text-center text-white shadow-glow">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] opacity-90">
              Ganador
            </p>
            <p className="mt-2 font-display text-4xl leading-none tracking-wide">{winner.name}</p>
            <p className="mt-3 text-sm opacity-90">
              {formatNumber(winner.monthPoints)} puntos en el período
            </p>
            <p className="mt-1 text-xs opacity-80">{winner.phone}</p>

            <a
              href="/admin/resultados"
              className="mt-5 inline-flex w-full items-center justify-center rounded-lg bg-black/25 px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-black/35"
            >
              Ver resultados
            </a>
          </section>
        ) : (
          <section className="card p-5">
            <h3 className="font-display text-2xl leading-none tracking-wide text-ink">
              SORTEO {period.toUpperCase()}
            </h3>
            {raffle ? (
              <>
                <p className="mt-2 text-sm text-muted">{raffle.name}</p>
                <p className="mt-1 text-xs text-dim">
                  Premio: {getRafflePrizeTitle(raffle)}
                </p>
              </>
            ) : (
              <p className="mt-2 text-sm text-muted">
                No hay un sorteo abierto para este período. Puedes girar igual, pero el
                resultado no se guardará.
              </p>
            )}

            <p className="mt-4 border-t border-line pt-4 text-xs leading-relaxed text-dim">
              Elegibilidad automática: participan los {n} usuarios que acumularon puntos en el
              período.
            </p>
          </section>
        )}

        <section className="card">
          <div className="border-b border-line px-5 py-3.5">
            <h3 className="text-sm font-semibold text-ink">Participantes ({n})</h3>
          </div>
          <ul className="max-h-[420px] divide-y divide-line overflow-y-auto">
            {participants.map((p, i) => (
              <li
                key={p.id}
                className={`flex items-center gap-3 px-5 py-2.5 text-sm ${
                  winner?.id === p.id ? 'bg-accent-soft' : ''
                }`}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: i % 2 === 0 ? '#e0392c' : '#f2941f' }}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1 truncate text-ink">{p.name}</span>
                <span className="shrink-0 text-xs text-dim">{formatNumber(p.monthPoints)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

/** Path de una porción de pastel entre dos ángulos (en grados). */
function slicePath(a0: number, a1: number): string {
  const r = R - 10;
  const [x0, y0] = point(a0, r);
  const [x1, y1] = point(a1, r);
  const largeArc = a1 - a0 > 180 ? 1 : 0;
  return `M ${R} ${R} L ${x0} ${y0} A ${r} ${r} 0 ${largeArc} 1 ${x1} ${y1} Z`;
}

function point(angleDeg: number, radius: number): [number, number] {
  const rad = (angleDeg * Math.PI) / 180;
  return [R + radius * Math.cos(rad), R + radius * Math.sin(rad)];
}

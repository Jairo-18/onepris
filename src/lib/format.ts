/** Helpers de presentación. Sin dependencias externas: `Intl` basta. */

const LOCALE = 'es-CO';

/** 1820 → "1.820" */
export function formatNumber(n: number): string {
  return new Intl.NumberFormat(LOCALE).format(n);
}

/** "2026-08-31" → "31 ago 2026" */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

/** "2026-08-13T20:15:00" → "13 ago, 8:15 p. m." */
export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(d);
}

/** Días completos que faltan hasta `iso`. Nunca negativo. */
export function daysUntil(iso: string): number {
  const target = new Date(iso).getTime();
  const now = Date.now();
  return Math.max(0, Math.ceil((target - now) / 86_400_000));
}

/** "Jhon Legarda" → "JL" */
export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

/** Recorta un nombre largo para que quepa en un segmento de la ruleta. */
export function shortName(name: string, max = 14): string {
  const parts = name.trim().split(/\s+/);
  const short = parts.length > 1 ? `${parts[0]} ${parts[1][0]}.` : parts[0];
  return short.length > max ? `${short.slice(0, max - 1)}…` : short;
}

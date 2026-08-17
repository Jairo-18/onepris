import type { Activity, Prize, Raffle, Transaction, User } from '@/types';
import { users as seedUsers } from '@/data/users';
import { prizes as seedPrizes } from '@/data/prizes';
import { raffles as seedRaffles } from '@/data/raffles';
import { transactions as seedTransactions } from '@/data/transactions';
import { activity as seedActivity } from '@/data/activity';

/**
 * Store en memoria con suscripción.
 *
 * ─── PUNTO DE CONEXIÓN DEL BACKEND ───────────────────────────────────────────
 * Todo el estado de la app vive aquí y sólo los servicios de `src/lib/*.service`
 * lo tocan. Para conectar una API real:
 *
 *   1. Reemplaza el cuerpo de los métodos de los servicios por `fetch()`.
 *   2. Mantén las mismas firmas y los mismos tipos de retorno.
 *   3. Llama a `notify()` (o migra a un cliente con caché tipo TanStack Query)
 *      después de cada mutación.
 *
 * Las páginas y los componentes no importan este archivo directamente, así que
 * no habrá que tocarlos.
 *
 * ⚠ El estado es efímero: se reinicia al recargar la página.
 */

/** El cliente "logueado" en las vistas de `/app`. */
export const CURRENT_USER_ID = 'u1';

export interface StoreState {
  users: User[];
  prizes: Prize[];
  raffles: Raffle[];
  transactions: Transaction[];
  activity: Activity[];
}

/** Clave de `sessionStorage`. Cambiar el sufijo invalida el estado guardado. */
const STORAGE_KEY = 'salchi-one-pris:v1';

// Copias superficiales de los seeds para no mutar los módulos de `src/data`.
function seedState(): StoreState {
  return {
    users: seedUsers.map((u) => ({ ...u })),
    prizes: seedPrizes.map((p) => ({ ...p })),
    raffles: seedRaffles.map((r) => ({ ...r })),
    transactions: seedTransactions.map((t) => ({ ...t })),
    activity: seedActivity.map((a) => ({ ...a })),
  };
}

/**
 * En el navegador rehidrata desde `sessionStorage` para que los cambios (puntos
 * asignados, premios creados, ganador del sorteo) sobrevivan a la navegación
 * entre páginas. En el build/SSR siempre arranca de los seeds.
 *
 * Se usa `sessionStorage` y no `localStorage` a propósito: cerrar la pestaña
 * devuelve la demo a su estado inicial.
 */
function initialState(): StoreState {
  if (typeof window === 'undefined') return seedState();
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoreState) : seedState();
  } catch {
    return seedState();
  }
}

let state: StoreState = initialState();

function persist(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Cuota llena o modo privado: la demo sigue funcionando sin persistir.
  }
}

/** Descarta los cambios de la sesión y vuelve a los datos de ejemplo. */
export function resetStore(): void {
  state = seedState();
  persist();
  listeners.forEach((l) => l(state));
}

type Listener = (s: StoreState) => void;
const listeners = new Set<Listener>();

export function getState(): StoreState {
  return state;
}

/** Suscribe un componente a los cambios. Devuelve la función de limpieza. */
export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Aplica un cambio y avisa a los suscriptores.
 * Reemplaza el objeto `state` completo para que `useSyncExternalStore` detecte
 * el cambio por identidad.
 */
export function setState(patch: Partial<StoreState>): void {
  state = { ...state, ...patch };
  persist();
  listeners.forEach((l) => l(state));
}

/** Id incremental legible para entidades creadas en sesión. */
export function makeId(prefix: string): string {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/** Registra una entrada en el feed de actividad del admin. */
export function logActivity(kind: Activity['kind'], message: string): void {
  const entry: Activity = {
    id: makeId('a'),
    kind,
    message,
    date: new Date().toISOString(),
  };
  setState({ activity: [entry, ...state.activity] });
}

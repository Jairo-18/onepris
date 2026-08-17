import { useSyncExternalStore } from 'react';
import { getState, subscribe, type StoreState } from './store';

/**
 * Conecta una isla React al store en memoria.
 *
 * El selector debe devolver un valor estable (mismo objeto si nada cambió) o un
 * primitivo; `setState` reemplaza el objeto raíz, así que seleccionar un array
 * del estado funciona por identidad.
 *
 *   const users = useStore((s) => s.users);
 */
export function useStore<T>(selector: (s: StoreState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(getState()),
    () => selector(getState()) // el server render usa los seeds
  );
}

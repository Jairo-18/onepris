import type { Prize } from '@/types';
import { getState, logActivity, makeId, setState } from './store';

/** → GET /api/prizes */
export function listPrizes(): Prize[] {
  return getState().prizes;
}

/** Premios visibles para el cliente. → GET /api/prizes?active=true */
export function listActivePrizes(): Prize[] {
  return listPrizes().filter((p) => p.active);
}

/** → GET /api/prizes/:id */
export function getPrize(id: string): Prize | undefined {
  return listPrizes().find((p) => p.id === id);
}

/** → POST /api/prizes */
export function createPrize(input: Omit<Prize, 'id'>): Prize {
  const prize: Prize = { ...input, id: makeId('p') };
  setState({ prizes: [prize, ...getState().prizes] });
  logActivity('premio', `Creaste el premio "${prize.title}"`);
  return prize;
}

/** → PATCH /api/prizes/:id */
export function updatePrize(id: string, patch: Partial<Omit<Prize, 'id'>>): void {
  const { prizes } = getState();
  const prize = prizes.find((p) => p.id === id);
  setState({ prizes: prizes.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
  if (prize) logActivity('premio', `Editaste el premio "${patch.title ?? prize.title}"`);
}

/** → DELETE /api/prizes/:id */
export function deletePrize(id: string): void {
  const { prizes } = getState();
  const prize = prizes.find((p) => p.id === id);
  setState({ prizes: prizes.filter((p) => p.id !== id) });
  if (prize) logActivity('premio', `Eliminaste el premio "${prize.title}"`);
}

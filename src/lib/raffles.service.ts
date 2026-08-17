import type { PeriodType, Raffle, User } from '@/types';
import { getState, logActivity, makeId, setState } from './store';
import { getPrize } from './prizes.service';

/** → GET /api/raffles */
export function listRaffles(): Raffle[] {
  return [...getState().raffles].sort((a, b) => +new Date(b.date) - +new Date(a.date));
}

/** El sorteo en curso, si hay. → GET /api/raffles/active */
export function getActiveRaffle(): Raffle | undefined {
  return listRaffles().find((r) => r.status === 'activo');
}

/** El próximo sorteo por fecha: el activo, o el programado más cercano. */
export function getNextRaffle(): Raffle | undefined {
  return (
    getActiveRaffle() ??
    listRaffles()
      .filter((r) => r.status === 'programado')
      .sort((a, b) => +new Date(a.date) - +new Date(b.date))[0]
  );
}

export function listFinishedRaffles(): Raffle[] {
  return listRaffles().filter((r) => r.status === 'finalizado');
}

/** El sorteo finalizado más reciente — lo que muestra `/admin/resultados`. */
export function getLatestResult(): Raffle | undefined {
  return listFinishedRaffles()[0];
}

/**
 * Elegibilidad automática: participa todo usuario con puntos en el período.
 * → GET /api/raffles/:id/participants
 */
export function getParticipants(_period: PeriodType = 'mensual'): User[] {
  return getState()
    .users.filter((u) => u.monthPoints > 0)
    .sort((a, b) => b.monthPoints - a.monthPoints);
}

/** → POST /api/raffles */
export function createRaffle(input: Omit<Raffle, 'id'>): Raffle {
  const raffle: Raffle = { ...input, id: makeId('r') };
  setState({ raffles: [raffle, ...getState().raffles] });
  logActivity('sorteo', `Programaste "${raffle.name}"`);
  return raffle;
}

/** → PATCH /api/raffles/:id */
export function updateRaffle(id: string, patch: Partial<Omit<Raffle, 'id'>>): void {
  setState({
    raffles: getState().raffles.map((r) => (r.id === id ? { ...r, ...patch } : r)),
  });
}

/** → DELETE /api/raffles/:id */
export function deleteRaffle(id: string): void {
  const { raffles } = getState();
  const raffle = raffles.find((r) => r.id === id);
  setState({ raffles: raffles.filter((r) => r.id !== id) });
  if (raffle) logActivity('sorteo', `Eliminaste "${raffle.name}"`);
}

/**
 * Cierra un sorteo con el ganador que salió en la ruleta.
 * → POST /api/raffles/:id/finish
 */
export function finishRaffle(raffleId: string, winnerId: string, participantIds: string[]): void {
  const { raffles, users } = getState();
  const raffle = raffles.find((r) => r.id === raffleId);
  const winner = users.find((u) => u.id === winnerId);

  updateRaffle(raffleId, { status: 'finalizado', winnerId, participantIds });

  if (raffle && winner) {
    logActivity('sorteo', `Finalizaste "${raffle.name}" — ganó ${winner.name}`);
  }
}

/** Nombre del premio de un sorteo, para mostrar en listas. */
export function getRafflePrizeTitle(raffle: Raffle): string {
  return getPrize(raffle.prizeId)?.title ?? 'Premio por definir';
}

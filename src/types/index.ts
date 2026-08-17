/**
 * Modelo de dominio de Salchi One Pris.
 *
 * Estos tipos son el contrato entre la UI y `src/lib/*`. Cuando se conecte el
 * backend real, las respuestas de la API deben mapearse a estas formas y ni las
 * páginas ni los componentes tendrán que cambiar.
 */

/** Cada cuánto se sortea. Define el corte de puntos elegibles. */
export type PeriodType = 'mensual' | 'quincenal';

export type RaffleStatus = 'programado' | 'activo' | 'finalizado';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  /** Opcional: el registro no la exige. */
  address?: string;
  /** Puntos acumulados en el período vigente — determina la elegibilidad. */
  monthPoints: number;
  /** Histórico acumulado desde el registro. */
  totalPoints: number;
  /** ISO date. */
  joinedAt: string;
}

export interface Prize {
  id: string;
  title: string;
  description: string;
  image: string;
  /** ISO date del sorteo al que pertenece. */
  raffleDate: string;
  period: PeriodType;
  /** Un premio inactivo no aparece en las vistas de cliente. */
  active: boolean;
}

export interface Raffle {
  id: string;
  name: string;
  /** ISO date. */
  date: string;
  prizeId: string;
  period: PeriodType;
  status: RaffleStatus;
  /** Sólo cuando `status === 'finalizado'`. */
  winnerId?: string;
  /** Snapshot de participantes al momento del sorteo. */
  participantIds?: string[];
}

export interface Transaction {
  id: string;
  userId: string;
  /** Qué compró: "Salchipapa personal", "Combo familiar"… */
  product: string;
  points: number;
  /** ISO datetime. */
  date: string;
}

export type ActivityKind = 'puntos' | 'registro' | 'premio' | 'sorteo';

export interface Activity {
  id: string;
  kind: ActivityKind;
  message: string;
  /** ISO datetime. */
  date: string;
}

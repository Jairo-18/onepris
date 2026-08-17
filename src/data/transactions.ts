import type { Transaction } from '@/types';

/** Historial de compras. El del usuario actual (`u1`) es el más poblado. */
export const transactions: Transaction[] = [
  { id: 't1', userId: 'u1', product: 'Combo Familiar + Gaseosa 1.5L', points: 80, date: '2026-08-13T20:15:00' },
  { id: 't2', userId: 'u1', product: 'Salchipapa Personal', points: 35, date: '2026-08-10T19:40:00' },
  { id: 't3', userId: 'u1', product: 'Salchipapa Especial + Nachos', points: 60, date: '2026-08-07T21:05:00' },
  { id: 't4', userId: 'u1', product: 'Combo Doble', points: 55, date: '2026-08-04T20:30:00' },
  { id: 't5', userId: 'u1', product: 'Salchipapa Personal', points: 35, date: '2026-08-02T18:55:00' },
  { id: 't6', userId: 'u1', product: 'Picada Salchi Fuego', points: 75, date: '2026-07-29T21:20:00' },
  { id: 't7', userId: 'u1', product: 'Salchipapa Personal + Limonada', points: 40, date: '2026-07-25T19:10:00' },
  { id: 't8', userId: 'u2', product: 'Combo Familiar', points: 90, date: '2026-08-12T20:00:00' },
  { id: 't9', userId: 'u3', product: 'Picada Salchi Fuego', points: 75, date: '2026-08-11T21:35:00' },
  { id: 't10', userId: 'u4', product: 'Salchipapa Especial', points: 50, date: '2026-08-09T19:25:00' },
  { id: 't11', userId: 'u5', product: 'Combo Doble', points: 55, date: '2026-08-08T20:45:00' },
  { id: 't12', userId: 'u6', product: 'Salchipapa Personal', points: 35, date: '2026-08-06T18:30:00' },
];

import type { Activity } from '@/types';

/** Feed del dashboard admin, del más reciente al más antiguo. */
export const activity: Activity[] = [
  { id: 'a1', kind: 'puntos', message: 'Asignaste 80 puntos a Jhon Legarda', date: '2026-08-13T20:16:00' },
  { id: 'a2', kind: 'registro', message: 'Sofía Cardona se registró con el código QR', date: '2026-08-13T19:02:00' },
  { id: 'a3', kind: 'puntos', message: 'Asignaste 90 puntos a Valentina Ríos', date: '2026-08-12T20:01:00' },
  { id: 'a4', kind: 'premio', message: 'Creaste el premio "Combo Familiar Salchi"', date: '2026-08-11T11:30:00' },
  { id: 'a5', kind: 'puntos', message: 'Asignaste 75 puntos a Camilo Restrepo', date: '2026-08-11T21:36:00' },
  { id: 'a6', kind: 'sorteo', message: 'Programaste "Quincena Fuego — 2da de Agosto"', date: '2026-08-10T09:15:00' },
  { id: 'a7', kind: 'registro', message: 'Ricardo Peña se registró con el código QR', date: '2026-08-09T18:44:00' },
  { id: 'a8', kind: 'sorteo', message: 'Finalizaste "Sorteo de Julio" — ganó Valentina Ríos', date: '2026-07-31T22:00:00' },
];

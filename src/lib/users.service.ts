import type { Transaction, User } from '@/types';
import { CURRENT_USER_ID, getState, logActivity, makeId, setState } from './store';

/** → GET /api/users */
export function listUsers(): User[] {
  return getState().users;
}

/** → GET /api/users/:id */
export function getUser(id: string): User | undefined {
  return getState().users.find((u) => u.id === id);
}

/** El cliente logueado en `/app`. → GET /api/me */
export function getCurrentUser(): User {
  const user = getUser(CURRENT_USER_ID);
  if (!user) throw new Error(`Usuario actual "${CURRENT_USER_ID}" no encontrado`);
  return user;
}

/** Búsqueda por nombre, correo o celular. Sin acentos ni mayúsculas. */
export function searchUsers(query: string): User[] {
  const q = normalize(query);
  if (!q) return listUsers();
  return listUsers().filter((u) =>
    [u.name, u.email, u.phone].some((field) => normalize(field).includes(q))
  );
}

/**
 * Suma puntos manualmente a un usuario y registra la compra en su historial.
 * → POST /api/users/:id/points
 */
export function assignPoints(userId: string, points: number, product: string): void {
  if (points <= 0) throw new Error('Los puntos deben ser mayores a cero');

  const { users, transactions } = getState();
  const user = users.find((u) => u.id === userId);
  if (!user) throw new Error(`Usuario "${userId}" no encontrado`);

  const tx: Transaction = {
    id: makeId('t'),
    userId,
    product: product.trim() || 'Compra en local',
    points,
    date: new Date().toISOString(),
  };

  setState({
    users: users.map((u) =>
      u.id === userId
        ? { ...u, monthPoints: u.monthPoints + points, totalPoints: u.totalPoints + points }
        : u
    ),
    transactions: [tx, ...transactions],
  });

  logActivity('puntos', `Asignaste ${points} puntos a ${user.name}`);
}

/** → PATCH /api/me */
export function updateUser(userId: string, patch: Partial<Omit<User, 'id'>>): void {
  const { users } = getState();
  setState({
    users: users.map((u) => (u.id === userId ? { ...u, ...patch } : u)),
  });
}

/** Ranking del período, de más a menos puntos. → GET /api/ranking */
export function getRanking(): User[] {
  return [...listUsers()].sort((a, b) => b.monthPoints - a.monthPoints);
}

/** Historial de compras de un usuario, del más reciente al más antiguo. */
export function getUserTransactions(userId: string): Transaction[] {
  return getState()
    .transactions.filter((t) => t.userId === userId)
    .sort((a, b) => +new Date(b.date) - +new Date(a.date));
}

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim();
}

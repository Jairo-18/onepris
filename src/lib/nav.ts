import type { IconName } from '@/components/icons';

export interface NavItem {
  label: string;
  href: string;
  icon: IconName;
}

/** Menú de la app de usuario (`/app/*`). */
export const userNav: NavItem[] = [
  { label: 'Mis puntos', href: '/app', icon: 'points' },
  { label: 'Sorteos', href: '/app/sorteos', icon: 'raffle' },
  { label: 'Ver premios', href: '/app/premios', icon: 'gift' },
  { label: 'Puntaje global', href: '/app/ranking', icon: 'trophy' },
  { label: 'Historial', href: '/app/historial', icon: 'history' },
  { label: 'Mi perfil', href: '/app/perfil', icon: 'user' },
  { label: 'Cambiar contraseña', href: '/app/password', icon: 'lock' },
];

/** Sidebar del panel admin (`/admin/*`). */
export const adminNav: NavItem[] = [
  { label: 'Dashboard general', href: '/admin', icon: 'dashboard' },
  { label: 'Usuarios / asignar puntos', href: '/admin/usuarios', icon: 'users' },
  { label: 'Código QR de registro', href: '/admin/qr', icon: 'qr' },
  { label: 'Gestión de premios', href: '/admin/premios', icon: 'gift' },
  { label: 'Gestión de sorteos', href: '/admin/sorteos', icon: 'raffle' },
  { label: 'Ruleta de premios', href: '/admin/ruleta', icon: 'wheel' },
  { label: 'Resultados del sorteo', href: '/admin/resultados', icon: 'flag' },
];

/**
 * Marca activo el item cuyo href coincide con la ruta actual.
 * Los índices (`/app`, `/admin`) exigen coincidencia exacta para no quedar
 * siempre activos.
 */
export function isActive(href: string, pathname: string): boolean {
  const path = pathname.replace(/\/$/, '') || '/';
  if (href === '/app' || href === '/admin') return path === href;
  return path === href || path.startsWith(`${href}/`);
}

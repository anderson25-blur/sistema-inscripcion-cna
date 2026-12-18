import {
  Activity, CalendarClock, ClipboardCheck, GraduationCap, LayoutDashboard, ShieldCheck,
} from 'lucide-react';

export const NAV_LINKS = [
  { to: '/admin/dashboard', label: 'Resumen general', icon: LayoutDashboard, key: 'dashboard', section: 'Vista general' },
  { to: '/admin/inscripciones', label: 'Registro de postulantes', icon: ClipboardCheck, key: 'inscripciones', section: 'Gestión académica' },
  { to: '/admin/programas', label: 'Oferta formativa', icon: GraduationCap, key: 'programas', section: 'Configuración' },
  { to: '/admin/convocatorias', label: 'Calendario de ingreso', icon: CalendarClock, key: 'convocatorias', section: 'Configuración' },
  { to: '/admin/usuarios', label: 'Personal y permisos', icon: ShieldCheck, key: 'usuarios', section: 'Seguridad' },
];

export function linkForPath(pathname) {
  return NAV_LINKS.find((link) => pathname.startsWith(link.to)) || NAV_LINKS[0];
}

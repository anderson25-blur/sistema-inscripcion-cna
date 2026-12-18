import { Award, ClipboardList, GraduationCap, LayoutDashboard, Megaphone, Users } from 'lucide-react';

export const NAV_LINKS = [
  { to: '/admin/dashboard', label: 'Resumen', icon: LayoutDashboard, key: 'dashboard' },
  { to: '/admin/inscripciones', label: 'Postulantes', icon: ClipboardList, key: 'inscripciones' },
  { to: '/admin/certificados', label: 'Certificados QR', icon: Award, key: 'certificados' },
  { to: '/admin/programas', label: 'Carreras', icon: GraduationCap, key: 'programas' },
  { to: '/admin/convocatorias', label: 'Convocatorias', icon: Megaphone, key: 'convocatorias' },
  { to: '/admin/usuarios', label: 'Accesos', icon: Users, key: 'usuarios' },
];

export function linkForPath(pathname) {
  return NAV_LINKS.find((link) => pathname.startsWith(link.to)) || NAV_LINKS[0];
}

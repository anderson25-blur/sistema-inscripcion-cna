import { CalendarDays, ChevronRight, CircleHelp, LogOut, Menu, ShieldCheck } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ROLE_LABELS } from '../../config/rolePermissions';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/cn';
import { fechaLarga } from '../../utils/format';
import { ROL_BADGE } from '../../utils/labels';
import { linkForPath } from './navigation';

export default function Topbar({ onMenu }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const current = linkForPath(pathname);
  const initials = (user?.usuario || 'CNA').slice(0, 2).toUpperCase();

  function salir() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="admin-topbar sticky top-0 z-20">
      <div className="flex min-h-[76px] items-center gap-3 px-4 sm:px-6 lg:px-9">
        <button type="button" className="icon-btn lg:hidden" onClick={onMenu} aria-label="Abrir menú">
          <Menu size={21} />
        </button>

        <div className="min-w-0">
          <nav aria-label="Ruta de navegación" className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[.13em] text-[#A09388]">
            <span>Administración</span>
            <ChevronRight size={11} />
            <span className="truncate text-[#A75A44]">{current.section}</span>
          </nav>
          <h2 className="mt-1 truncate font-display text-[20px] font-semibold leading-tight text-[#30252B]">{current.label}</h2>
        </div>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <span className="hidden items-center gap-2 rounded-xl border border-[#E6DED3] bg-[#FBF8F2] px-3 py-2 text-[11px] font-semibold text-[#81756C] lg:inline-flex">
            <CalendarDays size={14} className="text-[#C45D43]" /> {fechaLarga()}
          </span>
          <span className="hidden items-center gap-1.5 rounded-lg bg-[#EAF0E7] px-2.5 py-2 text-[10px] font-bold text-[#5C704B] md:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#74855A]" /> Sistema activo
          </span>
          <div className="admin-topbar-user flex items-center gap-2.5">
            <span className="admin-avatar grid h-9 w-9 place-items-center rounded-xl font-display text-sm font-semibold">
              {initials}
            </span>
            <div className="hidden leading-tight sm:block">
              <p className="max-w-[120px] truncate text-xs font-bold text-[#30252B]">{user?.usuario}</p>
              <span className={cn('mt-1 inline-flex rounded-md px-1.5 py-0.5 text-[9px] font-bold ring-1 ring-inset', ROL_BADGE[user?.rol] || ROL_BADGE.ROLE_CONSULTA)}>
                {ROLE_LABELS[user?.rol] || user?.rol}
              </span>
            </div>
          </div>
          <button type="button" className="btn-ghost !min-h-[38px] !rounded-xl !px-3 !py-2" onClick={salir} title="Cerrar sesión">
            <LogOut size={15} /> <span className="hidden sm:inline">Salir</span>
          </button>
        </div>
      </div>
    </header>
  );
}

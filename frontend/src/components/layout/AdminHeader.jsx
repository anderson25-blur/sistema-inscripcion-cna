import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, ExternalLink, LogOut, Menu, X } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { permissionsFor, ROLE_LABELS } from '../../config/rolePermissions';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/cn';
import { fechaLarga } from '../../utils/format';
import { ROL_BADGE } from '../../utils/labels';
import InstitutionalLogo from '../common/InstitutionalLogo';
import { NAV_LINKS } from './navigation';

export default function AdminHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const allowed = new Set(permissionsFor(user?.rol).pages);
  const links = NAV_LINKS.filter((link) => allowed.has(link.key));
  const initials = (user?.usuario || 'CN').slice(0, 2).toUpperCase();

  function salir() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-ink text-white shadow-elevated">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center gap-3">
          <Link to="/admin/dashboard" className="flex min-w-0 items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white p-1 ring-1 ring-cyanx/40">
              <InstitutionalLogo className="h-full w-full" />
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate font-display text-sm font-bold tracking-wide text-white">
                CNA <span className="text-cyanx-light">Gestión</span>
              </p>
              <p className="hidden truncate text-[11px] text-slate-400 sm:block">IESTP Andrés Avelino Cáceres D.</p>
            </div>
          </Link>

          <div className="ml-auto flex items-center gap-2.5">
            <span className="hidden items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 md:inline-flex">
              <CalendarDays size={14} className="text-cyanx-light" /> {fechaLarga()}
            </span>

            <Link
              to="/inscripcion"
              className="hidden items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10 xl:inline-flex"
            >
              Ficha pública <ExternalLink size={12} />
            </Link>

            <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 py-1 pl-1.5 pr-3">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-cyanx to-iris font-display text-xs font-bold text-white">
                {initials}
              </span>
              <div className="hidden leading-tight sm:block">
                <p className="text-xs font-bold text-white">{user?.usuario}</p>
                <span className={cn('inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset', ROL_BADGE[user?.rol] || ROL_BADGE.ROLE_CONSULTA)}>
                  {ROLE_LABELS[user?.rol] || user?.rol}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={salir}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-200"
            >
              <LogOut size={15} />
              <span className="hidden sm:inline">Salir</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Abrir navegación"
              className="grid h-9 w-9 place-items-center rounded-xl border border-white/15 bg-white/5 text-slate-200 lg:hidden"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        <nav aria-label="Navegación administrativa" className="hidden items-center gap-1 border-t border-white/10 py-1.5 lg:flex">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.key}
                to={link.to}
                className={({ isActive }) => cn(
                  'relative flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition',
                  isActive ? 'text-cyanx-light' : 'text-slate-300 hover:bg-white/5 hover:text-white',
                )}
              >
                {({ isActive }) => (
                  <>
                    <Icon size={16} />
                    <span>{link.label}</span>
                    {isActive ? (
                      <motion.span
                        layoutId="top-nav-pill"
                        className="absolute inset-0 -z-10 rounded-xl bg-white/10 ring-1 ring-cyanx/35"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    ) : null}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-white/10 bg-ink-soft lg:hidden"
          >
            <div className="space-y-1 px-4 py-3">
              {links.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.key}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) => cn(
                      'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition',
                      isActive ? 'bg-cyanx/15 text-cyanx-light ring-1 ring-cyanx/30' : 'text-slate-300 hover:bg-white/5 hover:text-white',
                    )}
                  >
                    <Icon size={17} />
                    <span>{link.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

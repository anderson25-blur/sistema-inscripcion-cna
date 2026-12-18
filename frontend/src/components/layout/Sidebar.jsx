import { AnimatePresence, motion } from 'framer-motion';
import { NavLink } from 'react-router-dom';
import {
  ArrowUpRight, BookOpen, ChevronLeft, ChevronRight, DoorOpen, X,
} from 'lucide-react';
import InstitutionalLogo from '../common/InstitutionalLogo';
import { permissionsFor, ROLE_LABELS } from '../../config/rolePermissions';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/cn';
import { NAV_LINKS } from './navigation';

function SidebarContent({ collapsed = false, onNavigate, onToggle, onClose }) {
  const { user } = useAuth();
  const allowed = new Set(permissionsFor(user?.rol).pages);
  const links = NAV_LINKS.filter((link) => allowed.has(link.key));
  const sections = [...new Set(links.map((link) => link.section))];

  return (
    <div className="admin-sidebar relative flex h-full flex-col overflow-hidden">
      <div className="admin-sidebar-brand flex min-h-[94px] items-center gap-3 px-5 py-5">
        <InstitutionalLogo className="h-12 w-12 shrink-0 rounded-2xl bg-[#F7EEE5] p-1.5 shadow-lg" />
        {!collapsed ? (
          <div className="min-w-0">
            <p className="font-display text-[25px] font-semibold leading-none tracking-tight text-[#FBF8F2]">
              CNA<span className="text-[#E28A68]">.</span>
            </p>
            <p className="mt-2 max-w-[160px] text-[9px] font-bold uppercase leading-4 tracking-[.13em] text-white/50">
              Centro de Nivelación Académica
            </p>
          </div>
        ) : null}
        {onClose ? (
          <button type="button" className="ml-auto rounded-lg p-2 text-white/65 hover:bg-white/10" onClick={onClose} aria-label="Cerrar menú">
            <X size={18} />
          </button>
        ) : null}
      </div>

      {!collapsed ? (
        <div className="mx-4 mt-5 rounded-xl border border-white/10 bg-white/[.045] px-3 py-3">
          <p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-[#E28A68]">Área de trabajo</p>
          <p className="mt-1 text-xs font-semibold text-white/85">Administración académica</p>
        </div>
      ) : null}

      <nav className="relative flex-1 space-y-6 overflow-y-auto px-3 py-6">
        {sections.map((section) => (
          <div key={section}>
            {!collapsed ? (
              <p className="mb-2 px-3 text-[9px] font-extrabold uppercase tracking-[.2em] text-white/35">{section}</p>
            ) : <div className="mx-auto mb-2 h-px w-7 bg-white/15" />}
            <div className="space-y-1">
              {links.filter((link) => link.section === section).map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.key}
                    to={link.to}
                    onClick={onNavigate}
                    title={collapsed ? link.label : undefined}
                    className={({ isActive }) => cn(
                      'admin-sidebar-link',
                      collapsed && 'justify-center px-0',
                      isActive && 'active',
                    )}
                  >
                    <Icon size={18} strokeWidth={1.85} className="shrink-0" />
                    {!collapsed ? <span className="truncate">{link.label}</span> : null}
                    {!collapsed && link.key === 'dashboard' ? <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#E28A68]" /> : null}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        {!collapsed ? (
          <div className="mb-2 flex items-center gap-3 rounded-xl bg-white/[.055] px-3 py-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#C45D43] font-display text-sm font-bold text-white">
              {(user?.usuario || 'C').slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-white">{user?.usuario}</p>
              <p className="mt-0.5 truncate text-[10px] text-[#E5AE8E]">{ROLE_LABELS[user?.rol] || user?.rol}</p>
            </div>
          </div>
        ) : null}
        <a href="/" target="_blank" rel="noopener noreferrer" className={cn('admin-sidebar-link mb-1', collapsed && 'justify-center px-0')}>
          <DoorOpen size={17} />
          {!collapsed ? <><span>Ver portal público</span><ArrowUpRight size={13} className="ml-auto" /></> : null}
        </a>
        {onToggle ? (
          <button
            type="button"
            onClick={onToggle}
            className="flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-[10px] font-bold uppercase tracking-[.13em] text-white/40 transition hover:bg-white/5 hover:text-white/80"
            aria-label={collapsed ? 'Expandir menú' : 'Contraer menú'}
          >
            {collapsed ? <ChevronRight size={16} /> : <><ChevronLeft size={16} /> Reducir menú</>}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export default function Sidebar({ open, onClose, collapsed, onToggle }) {
  return (
    <>
      <motion.aside
        className="fixed inset-y-0 left-0 z-30 hidden lg:block"
        animate={{ width: collapsed ? 88 : 270 }}
        transition={{ type: 'spring', stiffness: 320, damping: 34 }}
      >
        <SidebarContent collapsed={collapsed} onToggle={onToggle} />
      </motion.aside>

      <AnimatePresence>
        {open ? (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-[#21191E]/65 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={onClose}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-[286px] shadow-2xl lg:hidden"
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            >
              <SidebarContent onNavigate={onClose} onClose={onClose} />
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}

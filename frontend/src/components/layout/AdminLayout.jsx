import { useState } from 'react';
import { motion } from 'framer-motion';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

function readSidebarPreference() {
  try {
    return window.localStorage.getItem('cna_sidebar') === 'collapsed';
  } catch {
    return false;
  }
}

function writeSidebarPreference(collapsed) {
  try {
    window.localStorage.setItem('cna_sidebar', collapsed ? 'collapsed' : 'expanded');
  } catch {
    // El estado visual sigue funcionando aunque el navegador bloquee el almacenamiento.
  }
}

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(readSidebarPreference);
  const location = useLocation();

  function toggle() {
    setCollapsed((previous) => {
      const next = !previous;
      writeSidebarPreference(next);
      return next;
    });
  }

  return (
    <div className="admin-shell">
      <Sidebar open={open} onClose={() => setOpen(false)} collapsed={collapsed} onToggle={toggle} />
      <div className={collapsed ? 'admin-main transition-[padding] duration-300 lg:pl-[88px]' : 'admin-main transition-[padding] duration-300 lg:pl-[270px]'}>
        <Topbar onMenu={() => setOpen(true)} />
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          className="admin-page"
        >
          <Outlet />
          <div className="admin-footer mt-12 flex flex-col justify-between gap-2 border-t border-[#DCE2E8] pt-4 sm:flex-row">
            <span>IESTP “Andrés Avelino Cáceres Dorregaray” · CNA</span>
            <span>Plataforma de gestión académica · {new Date().getFullYear()}</span>
          </div>
        </motion.main>
      </div>
    </div>
  );
}

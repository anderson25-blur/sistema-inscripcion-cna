import { motion } from 'framer-motion';
import { Outlet, useLocation } from 'react-router-dom';
import AsistenteIA from '../common/AsistenteIA';
import AdminHeader from './AdminHeader';

export default function AdminLayout() {
  const location = useLocation();

  return (
    <div className="tech-grid-bg min-h-screen">
      <AdminHeader />
      <motion.main
        key={location.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8"
      >
        <Outlet />
      </motion.main>
      <AsistenteIA mode="admin" />
    </div>
  );
}

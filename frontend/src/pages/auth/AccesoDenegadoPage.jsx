import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, LayoutDashboard } from 'lucide-react';
import { ROLE_LABELS } from '../../config/rolePermissions';
import { useAuth } from '../../context/AuthContext';

export default function AccesoDenegadoPage() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="tech-grid-bg grid min-h-screen place-items-center px-4">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="panel w-full max-w-lg overflow-hidden text-center">
        <div className="h-1.5 w-full bg-gradient-to-r from-cyanx via-indigo-500 to-iris" />
        <div className="p-8 sm:p-10">
          <img src="/images/forbidden-403.svg" alt="Acceso restringido" className="mx-auto h-40 w-auto" />
          <p className="kicker mt-4">Error 403</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink">Acceso restringido</h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            {isAuthenticated
              ? <>Tu perfil <strong className="text-ink">{ROLE_LABELS[user?.rol] || user?.rol}</strong> no cuenta con permisos para este módulo. Contacta a un administrador si requieres habilitación.</>
              : 'Debes iniciar sesión con una cuenta institucional autorizada para acceder.'}
          </p>
          <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
            <button type="button" className="btn-outline" onClick={() => navigate(-1)}>
              <ArrowLeft size={16} /> Volver atrás
            </button>
            <Link to={isAuthenticated ? '/admin/dashboard' : '/login'} className="btn-cyan">
              <LayoutDashboard size={16} /> {isAuthenticated ? 'Ir al panel' : 'Iniciar sesión'}
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

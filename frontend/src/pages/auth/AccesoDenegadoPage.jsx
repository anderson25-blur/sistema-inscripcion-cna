import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, LayoutDashboard, ShieldAlert } from 'lucide-react';
import { ROLE_LABELS } from '../../config/rolePermissions';
import { useAuth } from '../../context/AuthContext';

export default function AccesoDenegadoPage() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <main className="grid min-h-screen place-items-center bg-[#F4EFE7] bg-[url('/images/pattern-grid.svg')] px-4 py-8">
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: .35 }}
        className="w-full max-w-xl overflow-hidden rounded-[25px] border border-[#E6DED3] bg-[#FBF8F2] shadow-lift"
      >
        <div className="relative overflow-hidden bg-[#30252B] px-8 py-9 text-center text-white">
          <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full border border-[#E28A68]/30 shadow-[0_0_0_25px_rgba(226,138,104,.04),0_0_0_55px_rgba(226,138,104,.025)]"/>
          <span className="relative mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-white/15 bg-white/[.07] text-[#E9A17F]">
            <ShieldAlert size={28}/>
          </span>
          <p className="relative mt-5 text-[10px] font-extrabold uppercase tracking-[.2em] text-[#E9A17F]">Control de acceso institucional</p>
          <h1 className="relative mt-2 font-display text-3xl font-semibold">Acceso restringido</h1>
          <p className="relative mt-2 font-mono text-[11px] text-white/45">ERROR 403 · PERMISOS INSUFICIENTES</p>
        </div>
        <div className="px-7 py-8 text-center sm:px-10">
          <img src="/images/forbidden-403.svg" alt="" className="mx-auto h-36 w-auto"/>
          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[#81756C]">
            {isAuthenticated
              ? <>La cuenta tiene el rol <strong className="text-[#30252B]">{ROLE_LABELS[user?.rol] || user?.rol}</strong> y no cuenta con permisos para ingresar a esta sección. Solicita la habilitación al administrador institucional.</>
              : 'Para continuar, inicia sesión con una cuenta autorizada por la institución.'}
          </p>
          <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
            <button type="button" className="btn-ghost" onClick={() => navigate(-1)}>
              <ArrowLeft size={16}/> Regresar
            </button>
            <Link to={isAuthenticated ? '/admin/dashboard' : '/login'} className="btn-primary">
              <LayoutDashboard size={16}/> {isAuthenticated ? 'Volver al resumen' : 'Iniciar sesión'}
            </Link>
          </div>
        </div>
      </motion.section>
    </main>
  );
}

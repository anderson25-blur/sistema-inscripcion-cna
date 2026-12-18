import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Eye, EyeOff, KeyRound, Loader2, LogIn, ShieldCheck, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import InstitutionalLogo from '../../components/common/InstitutionalLogo';
import { useAuth } from '../../context/AuthContext';
import { errorMessage } from '../../services/apiClient';

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated) navigate('/admin/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  async function submit(event) {
    event.preventDefault();
    if (!usuario.trim() || !password) {
      setError('Ingresa tu usuario y contraseña.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const user = await login(usuario.trim(), password);
      toast.success('Acceso validado.');
      const target = location.state?.from?.startsWith('/admin') ? location.state.from : '/admin/dashboard';
      navigate(target, { replace: true });
      return user;
    } catch (requestError) {
      setError(errorMessage(requestError, 'No se pudo validar el acceso. Verifica tus credenciales o contacta al administrador del sistema.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-slate-100 lg:grid-cols-[1.05fr_.95fr]">
      <section className="relative hidden min-h-screen overflow-hidden bg-[#0B1523] lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div className="absolute -right-44 -top-48 h-[580px] w-[580px] rounded-full border border-white/10 shadow-[0_0_0_50px_rgba(255,255,255,.025),0_0_0_110px_rgba(255,255,255,.02)]" />
        <div className="relative z-10 flex items-center gap-4">
          <InstitutionalLogo className="h-14 w-14 rounded-2xl bg-white p-1.5" />
          <div><p className="text-xs font-extrabold uppercase tracking-[.12em] text-white">IESTP Andrés Avelino Cáceres Dorregaray</p><p className="mt-1 text-[9px] font-bold uppercase tracking-[.2em] text-slate-400">Centro de Nivelación Académica</p></div>
        </div>
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-200/10 px-3 py-2 text-[9px] font-extrabold uppercase tracking-[.18em] text-amber-200"><ShieldCheck size={14} /> Entorno de acceso restringido</span>
          <h1 className="mt-7 text-5xl font-extrabold leading-[1.04] tracking-[-.06em] text-white xl:text-6xl">Gestión precisa. <span className="text-amber-300">Información confiable.</span></h1>
          <p className="mt-6 max-w-lg text-sm leading-8 text-slate-300">Espacio de trabajo para personal autorizado. Administra postulantes, programas y convocatorias desde una plataforma institucional.</p>
          <div className="mt-9 flex items-center gap-3 text-xs font-bold text-slate-300"><span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-amber-300"><KeyRound size={18} /></span> Autenticación y permisos por rol</div>
        </motion.div>
        <p className="relative z-10 text-[9px] font-bold uppercase tracking-[.16em] text-slate-500">Sistema CNA · {new Date().getFullYear()}</p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-[430px]">
          <Link to="/" className="mb-8 inline-flex items-center gap-2 text-xs font-extrabold text-slate-500 hover:text-slate-900"><ArrowLeft size={15} /> Portal institucional</Link>
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <InstitutionalLogo className="h-12 w-12" />
            <div><p className="text-sm font-extrabold text-slate-900">Acceso institucional</p><p className="text-[10px] text-slate-500">Centro de Nivelación Académica</p></div>
          </div>
          <form onSubmit={submit} className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-7 shadow-[0_24px_70px_-42px_rgba(11,21,35,.4)] sm:p-9">
            <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#14243A] via-[#2D5F83] to-[#B9783D]" />
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-[#254F70]"><ShieldCheck size={26} /></span>
            <p className="mt-7 text-[9px] font-extrabold uppercase tracking-[.2em] text-[#A36A36]">Personal autorizado</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#14243A]">Iniciar sesión</h2>
            <p className="mt-2 text-xs leading-6 text-slate-500">Introduce las credenciales asignadas para acceder al panel de administración.</p>
            {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold leading-6 text-red-700">{error}</p>}
            <label className="mt-7 block"><span className="label">Usuario</span><span className="relative block"><UserRound className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} /><input className="field !pl-10" value={usuario} onChange={(event) => setUsuario(event.target.value)} placeholder="Nombre de usuario" autoComplete="username" required /></span></label>
            <label className="mt-4 block"><span className="label">Contraseña</span><span className="relative block"><KeyRound className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} /><input className="field !pl-10 !pr-12" type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Contraseña" autoComplete="current-password" required /><button type="button" className="icon-btn absolute right-1 top-1/2 -translate-y-1/2" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
            <button type="submit" className="btn-primary mt-7 w-full !py-3.5" disabled={loading}>{loading ? <Loader2 size={17} className="animate-spin" /> : <LogIn size={17} />}{loading ? 'Validando acceso…' : 'Ingresar al sistema'}</button>
            <p className="mt-5 flex items-center justify-center gap-2 text-center text-[10px] font-semibold text-slate-400"><ShieldCheck size={13} /> Acceso protegido según el rol asignado.</p>
          </form>
        </motion.div>
      </section>
    </main>
  );
}

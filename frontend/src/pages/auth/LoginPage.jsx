import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Eye, EyeOff, KeyRound, Loader2, LogIn, ShieldCheck, UserRound,
} from 'lucide-react';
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
  const [verPassword, setVerPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated) navigate('/admin/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  async function onSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const user = await login(usuario.trim(), password);
      toast.success('Bienvenido, ' + user.usuario + '.');
      const destino = location.state?.from?.startsWith('/admin') ? location.state.from : '/admin/dashboard';
      navigate(destino, { replace: true });
    } catch (err) {
      setError(errorMessage(err, 'No se pudo iniciar sesión.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-[#F4EFE7] lg:grid-cols-[1.1fr_.9fr]">
      <section className="admin-login-visual relative hidden min-h-screen overflow-hidden lg:block">
        <img src="/images/login-bg.svg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-90"/>
        <div className="absolute inset-0 bg-gradient-to-br from-[#21191E]/65 via-[#30252B]/38 to-[#30252B]/75"/>
        <div className="relative flex min-h-screen flex-col justify-between p-10 text-[#FBF8F2] xl:p-14">
          <Link to="/" className="flex items-center gap-4">
            <InstitutionalLogo className="h-14 w-14 rounded-2xl bg-[#FBF8F2] p-1.5 shadow-lg"/>
            <div>
              <p className="text-sm font-extrabold uppercase tracking-[.11em]">IESTP Andrés Avelino</p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-[.18em] text-white/55">Centro de Nivelación Académica</p>
            </div>
          </Link>

          <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:.55}} className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E9A17F]/35 bg-[#C45D43]/20 px-3 py-2 text-[10px] font-extrabold uppercase tracking-[.17em] text-[#F2B99E]">
              <ShieldCheck size={15}/> Plataforma de gestión académica
            </span>
            <h1 className="mt-7 max-w-lg font-display text-5xl font-semibold leading-[1.02] tracking-tight xl:text-[60px]">
              Orden para gestionar. <span className="text-[#E9A17F]">Claridad para avanzar.</span>
            </h1>
            <p className="mt-6 max-w-lg text-sm leading-7 text-white/70">
              Accede al entorno institucional para administrar registros, organizar convocatorias y hacer seguimiento del proceso académico.
            </p>
            <div className="mt-9 flex items-center gap-3 text-xs font-semibold text-white/75">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/15 bg-white/[.07] text-[#E9A17F]"><KeyRound size={18}/></span>
              Área privada para personal autorizado
            </div>
          </motion.div>

          <p className="text-[10px] font-semibold uppercase tracking-[.12em] text-white/40">
            Sistema CNA · {new Date().getFullYear()} · IESTP “Andrés Avelino Cáceres Dorregaray”
          </p>
        </div>
      </section>

      <section className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-8">
        <motion.div initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.4}} className="w-full max-w-[430px]">
          <Link to="/" className="mb-8 inline-flex items-center gap-2 text-xs font-bold text-[#887B71] transition hover:text-[#B65B43]">
            <ArrowLeft size={15}/> Volver al portal institucional
          </Link>

          <div className="mb-7 flex items-center gap-3 lg:hidden">
            <InstitutionalLogo className="h-12 w-12"/>
            <div>
              <p className="font-display text-lg font-semibold text-[#30252B]">Acceso institucional</p>
              <p className="text-[11px] text-[#8A7D74]">Centro de Nivelación Académica</p>
            </div>
          </div>

          <form onSubmit={onSubmit} className="admin-login-card relative overflow-hidden rounded-[25px] border border-[#E6DED3] bg-[#FBF8F2] p-7 sm:p-9">
            <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#77805B] via-[#C45D43] to-[#E28A68]"/>
            <span className="grid h-14 w-14 place-items-center rounded-[17px] bg-[#F5E5DC] text-[#B65B43]">
              <ShieldCheck size={25} strokeWidth={1.8}/>
            </span>
            <p className="mt-7 text-[10px] font-extrabold uppercase tracking-[.2em] text-[#B65B43]">Acceso de personal</p>
            <h2 className="mt-2 font-display text-[34px] font-semibold leading-tight text-[#30252B]">Iniciar sesión</h2>
            <p className="mt-2 text-sm leading-6 text-[#8A7D74]">Introduce tus credenciales para ingresar al espacio de administración.</p>

            {error ? (
              <motion.p role="alert" initial={{opacity:0,y:-4}} animate={{opacity:1,y:0}} className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                {error}
              </motion.p>
            ) : null}

            <label className="mt-7 block">
              <span className="label">Usuario</span>
              <div className="relative">
                <UserRound className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A89A8D]" size={18}/>
                <input className="field" value={usuario} onChange={(event)=>setUsuario(event.target.value)} autoComplete="username" placeholder="Nombre de usuario" required/>
              </div>
            </label>

            <label className="mt-4 block">
              <span className="label">Contraseña</span>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A89A8D]" size={17}/>
                <input className="field pr-12" type={verPassword?'text':'password'} value={password} onChange={(event)=>setPassword(event.target.value)} autoComplete="current-password" placeholder="Escribe tu contraseña" required/>
                <button type="button" className="icon-btn absolute right-1.5 top-1/2 -translate-y-1/2" onClick={()=>setVerPassword((value)=>!value)} aria-label={verPassword?'Ocultar contraseña':'Mostrar contraseña'}>
                  {verPassword?<EyeOff size={17}/>:<Eye size={17}/>}
                </button>
              </div>
            </label>

            <button className="btn-primary mt-7 w-full !rounded-xl !py-3.5" type="submit" disabled={loading}>
              {loading?<Loader2 size={17} className="animate-spin"/>:<LogIn size={17}/>}
              {loading?'Validando acceso…':'Ingresar al sistema'}
            </button>
            <p className="mt-5 flex items-center justify-center gap-2 text-center text-[10px] font-semibold text-[#9B8E83]">
              <ShieldCheck size={13} className="text-[#77805B]"/> Acceso protegido según el rol asignado.
            </p>
          </form>
        </motion.div>
      </section>
    </main>
  );
}

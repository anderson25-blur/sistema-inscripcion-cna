import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, BookOpen, Eye, EyeOff, KeyRound, Loader2, LogIn, ShieldCheck, UserRound,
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
    <main className="grid min-h-screen bg-mist lg:grid-cols-[1.08fr_0.92fr]">
      <section className="relative hidden min-h-screen overflow-hidden bg-navy lg:block">
        <img src="/images/login-bg.svg" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0C2636]/55 via-[#15364A]/35 to-[#0C2636]/75" />
        <div className="relative flex min-h-screen flex-col justify-between p-10 text-white xl:p-14">
          <Link to="/" className="flex items-center gap-4">
            <InstitutionalLogo className="h-16 w-16 rounded-2xl bg-white p-1.5 shadow-lg" />
            <div>
              <p className="text-sm font-extrabold uppercase tracking-wide">IESTP Andrés Avelino</p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-white/70">Centro de Nivelación Académica</p>
            </div>
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="max-w-xl"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#F0D5A1]">
              <ShieldCheck size={15} /> Entorno de gestión institucional
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-tight xl:text-5xl">
              Organización académica con información clara y confiable.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-8 text-white/75">
              Administra las fichas de inscripción, revisa la información de los postulantes y realiza el seguimiento de cada proceso desde un solo espacio.
            </p>
            <div className="mt-9 flex items-center gap-3 text-sm font-semibold text-white/80">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10"><BookOpen size={19} /></span>
              Acceso destinado al personal autorizado
            </div>
          </motion.div>

          <p className="text-xs text-white/55">Plataforma de gestión del Centro de Nivelación Académica · {new Date().getFullYear()}</p>
        </div>
      </section>

      <section className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition hover:text-navy">
            <ArrowLeft size={16} /> Volver al portal institucional
          </Link>

          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <InstitutionalLogo className="h-12 w-12" />
            <div>
              <p className="text-sm font-extrabold text-navy">Acceso institucional</p>
              <p className="text-xs text-slate-500">Centro de Nivelación Académica</p>
            </div>
          </div>

          <form onSubmit={onSubmit} className="relative overflow-hidden rounded-3xl border border-line bg-white p-7 shadow-lift sm:p-9">
            <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-navy via-navy-royal to-gold" />
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#E8F1EE] text-navy-royal">
              <KeyRound size={25} />
            </span>
            <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.16em] text-navy-royal">Área administrativa</p>
            <h2 className="mt-2 text-3xl font-extrabold text-navy">Iniciar sesión</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">Ingresa tus credenciales institucionales para continuar.</p>

            {error ? (
              <motion.p
                role="alert"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
              >
                {error}
              </motion.p>
            ) : null}

            <label className="mt-6 block">
              <span className="label">Usuario</span>
              <div className="relative">
                <UserRound className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  className="field"
                  value={usuario}
                  onChange={(event) => setUsuario(event.target.value)}
                  autoComplete="username"
                  placeholder="Escribe tu usuario"
                  required
                />
              </div>
            </label>

            <label className="mt-4 block">
              <span className="label">Contraseña</span>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  className="field pr-12"
                  type={verPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  placeholder="Escribe tu contraseña"
                  required
                />
                <button
                  type="button"
                  className="icon-btn absolute right-1.5 top-1/2 -translate-y-1/2"
                  onClick={() => setVerPassword((value) => !value)}
                  aria-label={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {verPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>

            <button className="btn-primary mt-7 w-full !py-3.5" type="submit" disabled={loading}>
              {loading ? <Loader2 size={17} className="animate-spin" /> : <LogIn size={17} />}
              {loading ? 'Validando acceso…' : 'Ingresar al sistema'}
            </button>

            <p className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-slate-400">
              <ShieldCheck size={14} /> Acceso protegido según el rol asignado.
            </p>
          </form>
        </motion.div>
      </section>
    </main>
  );
}

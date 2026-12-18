import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Eye, EyeOff, KeyRound, Loader2, LogIn, ShieldCheck, Sparkles, UserRound } from 'lucide-react';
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
      toast.success(`Bienvenido, ${user.usuario}.`);
      const destino = location.state?.from?.startsWith('/admin') ? location.state.from : '/admin/dashboard';
      navigate(destino, { replace: true });
    } catch (err) {
      setError(errorMessage(err, 'No se pudo iniciar sesión.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="hero-mesh flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl">
        <div className="mb-5 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 backdrop-blur transition hover:bg-white/10">
            <ArrowLeft size={15} /> Volver al portal público
          </Link>
          <span className="hidden items-center gap-1.5 text-xs font-medium text-slate-400 sm:inline-flex">
            <ShieldCheck size={14} className="text-cyanx-light" /> Autenticación JWT · BCrypt
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid overflow-hidden rounded-3xl border border-white/15 bg-white shadow-elevated lg:grid-cols-[1fr_1.05fr]"
        >
          <form onSubmit={onSubmit} className="flex flex-col justify-center p-7 sm:p-10">
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-surface p-1.5 ring-1 ring-line">
                <InstitutionalLogo className="h-full w-full" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-cyanx-dark">Intranet CNA</p>
                <p className="font-display text-sm font-bold text-ink">IESTP Andrés Avelino Cáceres D.</p>
              </div>
            </div>

            <h1 className="mt-7 font-display text-3xl font-bold text-ink">Acceso al Panel</h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Ingresa tus credenciales institucionales para administrar las matrículas del CNA.
            </p>

            {error ? (
              <motion.p
                role="alert"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
              >
                {error}
              </motion.p>
            ) : null}

            <label className="mt-6 block">
              <span className="tech-label">Usuario</span>
              <div className="relative">
                <UserRound className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  className="tech-input"
                  value={usuario}
                  onChange={(e) => setUsuario(e.target.value)}
                  autoComplete="username"
                  placeholder="Ingresa tu usuario"
                  required
                />
              </div>
            </label>

            <label className="mt-4 block">
              <span className="tech-label">Contraseña</span>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  className="tech-input pr-12"
                  type={verPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="Ingresa tu contraseña"
                  required
                />
                <button
                  type="button"
                  className="icon-action absolute right-1.5 top-1/2 -translate-y-1/2"
                  onClick={() => setVerPassword((v) => !v)}
                  aria-label={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {verPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>

            <button className="btn-cyan mt-7 w-full !py-3 text-base" type="submit" disabled={loading}>
              {loading ? <Loader2 size={18} className="animate-spin" /> : <LogIn size={18} />}
              {loading ? 'Validando acceso…' : 'Ingresar al sistema'}
            </button>
          </form>

          <aside className="relative hidden flex-col justify-between overflow-hidden bg-ink p-10 text-white lg:flex">
            <img
              src="/images/login-portal.jpg"
              alt="Seguridad y gestión institucional"
              className="absolute inset-0 h-full w-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/35" />

            <div className="relative flex justify-end">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyanx/40 bg-ink/70 px-3 py-1 text-xs font-semibold text-cyanx-light backdrop-blur">
                <Sparkles size={13} /> Control por roles RBAC
              </span>
            </div>

            <div className="relative space-y-4">
              <h2 className="font-display text-3xl font-bold leading-tight">
                Gestión integral de{' '}
                <span className="text-cyanx-light">admisión académica</span>
              </h2>
              <p className="text-sm leading-6 text-slate-300">
                Supervisa postulantes en tiempo real, administra carreras, controla convocatorias y exporta reportes oficiales en Excel o PDF.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {['Administrador', 'Operador', 'Consulta'].map((rol) => (
                  <span key={rol} className="rounded-lg border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-slate-200 backdrop-blur">
                    {rol}
                  </span>
                ))}
              </div>
            </div>
          </aside>
        </motion.div>
      </div>
    </div>
  );
}

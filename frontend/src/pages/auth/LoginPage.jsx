import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Fingerprint, KeyRound, Loader2, LogIn, ShieldCheck, UserRound } from 'lucide-react';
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
    <main className="atlas-login">
      <section className="atlas-login-art">
        <div className="atlas-login-art-grid" aria-hidden="true" />
        <div className="atlas-login-brand">
          <InstitutionalLogo className="atlas-login-logo" />
          <div><strong>IESTP AACD</strong><small>CENTRO DE NIVELACIÓN ACADÉMICA</small></div>
        </div>

        <div className="atlas-login-art-copy">
          <span className="atlas-login-index"><i /> ÁREA DE PERSONAL / ACCESO RESTRINGIDO</span>
          <h1>La gestión<br />también tiene<br /><em>una ruta.</em></h1>
          <p>Un espacio de trabajo para organizar expedientes, revisar convocatorias y mantener cada proceso académico en orden.</p>
        </div>

        <div className="atlas-login-art-map" aria-hidden="true">
          <div className="atlas-login-ring atlas-login-ring-a" />
          <div className="atlas-login-ring atlas-login-ring-b" />
          <div className="atlas-login-ring atlas-login-ring-c" />
          <span className="atlas-login-map-cross">+</span>
          <span className="atlas-login-map-coordinate">CNA / 26</span>
        </div>

        <div className="atlas-login-art-footer"><span>PLATAFORMA INSTITUCIONAL</span><span>HUANCAYO · PERÚ</span></div>
      </section>

      <section className="atlas-login-main">
        <div className="atlas-login-main-top">
          <Link to="/" className="atlas-login-back"><ArrowLeft size={15} /> Volver al portal</Link>
          <span className="atlas-login-secure"><ShieldCheck size={14} /> SESIÓN PROTEGIDA</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="atlas-login-content">
          <span className="atlas-login-form-mark"><Fingerprint size={25} /></span>
          <span className="atlas-section-index">PUNTO DE CONTROL / 01</span>
          <h2>Bienvenido<br /><em>de vuelta.</em></h2>
          <p className="atlas-login-description">Ingresa con las credenciales asignadas por la institución para acceder a las herramientas de gestión.</p>

          <form onSubmit={submit} className="atlas-login-form">
            {error && <p role="alert" className="atlas-login-error">{error}</p>}

            <label className="atlas-login-field">
              <span>Usuario institucional</span>
              <div><UserRound size={17} /><input value={usuario} onChange={(event) => setUsuario(event.target.value)} autoComplete="username" placeholder="Nombre de usuario" required /></div>
            </label>

            <label className="atlas-login-field">
              <span>Contraseña</span>
              <div>
                <KeyRound size={17} />
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" placeholder="Tu contraseña" required />
                <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>

            <button type="submit" className="atlas-login-submit" disabled={loading}>
              {loading ? <Loader2 size={17} className="animate-spin" /> : <LogIn size={17} />}
              {loading ? 'Validando acceso…' : 'Entrar al sistema'}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <div className="atlas-login-note"><ShieldCheck size={15} /><span>El acceso y las opciones disponibles dependen del rol asignado a tu cuenta.</span></div>
        </motion.div>

        <div className="atlas-login-bottom"><span>IESTP “ANDRÉS AVELINO CÁCERES DORREGARAY”</span><span>SISTEMA CNA · {new Date().getFullYear()}</span></div>
      </section>
    </main>
  );
}

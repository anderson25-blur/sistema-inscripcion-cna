import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, BadgeCheck, BookOpen, CalendarDays, CheckCircle2,
  ClipboardList, GraduationCap, Landmark, LockKeyhole, ShieldCheck, Users,
} from 'lucide-react';
import { listarProgramas, obtenerConvocatoria } from '../../services/publicInscripcionService';

const PROGRAM_ICONS = [GraduationCap, BookOpen, Landmark, ClipboardList, ShieldCheck];

function fechaLarga(value) {
  if (!value) return 'Por confirmar';
  const date = new Date(value + 'T00:00:00');
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'long', year: 'numeric' }).format(date);
}

const FEATURES = [
  { icon: ShieldCheck, title: 'Información protegida', body: 'Los datos de inscripción se gestionan desde servicios institucionales con acceso controlado.' },
  { icon: ClipboardList, title: 'Proceso ordenado', body: 'Cada etapa solicita únicamente la información necesaria para completar la ficha.' },
  { icon: Users, title: 'Atención institucional', body: 'La plataforma centraliza la información de postulantes y los programas disponibles.' },
];

const STEPS = [
  { title: 'Consulta la convocatoria', body: 'Revisa las fechas y confirma que el periodo de inscripción esté habilitado.' },
  { title: 'Valida tu identidad', body: 'Ingresa tu DNI y consulta el servicio de identidad disponible.' },
  { title: 'Completa tus datos', body: 'Registra tu colegio de procedencia, celular y programa de estudio.' },
  { title: 'Guarda tu código', body: 'Al finalizar recibirás un código para identificar tu inscripción.' },
];

const FAQ = [
  ['¿Qué necesito para inscribirme?', 'Ten a la mano tu DNI, un número de celular activo, el nombre de tu colegio de procedencia y el programa que deseas seleccionar.'],
  ['¿Qué sucede si no se puede consultar mi DNI?', 'La plataforma te informará el resultado del servicio de identidad. Cuando la consulta no esté disponible, podrás completar los nombres manualmente para continuar con la validación del formulario.'],
  ['¿El código de inscripción es un certificado?', 'No. El código identifica la ficha recibida por el CNA. No acredita estudios ni la culminación de un programa.'],
];

export default function LandingPage() {
  const [programas, setProgramas] = useState([]);
  const [convocatoria, setConvocatoria] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [errorCatalogo, setErrorCatalogo] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.allSettled([listarProgramas(), obtenerConvocatoria()]).then(([programResult, callResult]) => {
      if (!active) return;
      if (programResult.status === 'fulfilled' && Array.isArray(programResult.value)) {
        setProgramas(programResult.value);
      } else {
        setErrorCatalogo(true);
      }
      if (callResult.status === 'fulfilled') setConvocatoria(callResult.value);
      setCargando(false);
    });
    return () => { active = false; };
  }, []);

  const abierta = Boolean(convocatoria);

  return (
    <div className="portal-shell">
      <header className="portal-header">
        <div className="portal-header-inner">
          <Link to="/" className="portal-brand" aria-label="Inicio CNA">
            <img src="/images/logo-institucion.png" alt="Logotipo institucional" />
            <span>
              <strong>IESTP Andrés Avelino Cáceres Dorregaray</strong>
              <small>Centro de Nivelación Académica</small>
            </span>
          </Link>
          <nav className="portal-nav" aria-label="Navegación principal">
            <a href="#programas">Programas</a>
            <a href="#proceso">Proceso</a>
            <a href="#consultas">Consultas</a>
          </nav>
          <div className="portal-header-actions">
            <Link to="/login" className="btn-ghost"><LockKeyhole size={14} /> Administración</Link>
          </div>
        </div>
      </header>

      <main>
        <section className="portal-hero">
          <div className="portal-hero-inner">
            <div>
              <span className="portal-kicker">Plataforma institucional de admisión</span>
              <h1>Tu siguiente etapa comienza con <span>una decisión.</span></h1>
              <p className="portal-hero-copy">
                Conoce la oferta de programas del Centro de Nivelación Académica y completa tu inscripción mediante un proceso digital, claro y organizado.
              </p>
              <div className="portal-hero-actions">
                <Link to="/inscripcion" className="portal-primary-link">Iniciar inscripción <ArrowRight size={16} /></Link>
                <a href="#programas" className="portal-secondary-link">Explorar programas <ArrowUpRight size={15} /></a>
              </div>
              <div className="portal-hero-note">
                <span><CheckCircle2 size={15} /> Registro digital</span>
                <span><ShieldCheck size={15} /> Validación de información</span>
                <span><ClipboardList size={15} /> Código de seguimiento</span>
              </div>
            </div>

            <aside className="portal-hero-panel">
              <span className="portal-hero-panel-label">Información de convocatoria</span>
              <h2>{convocatoria?.nombre || 'Convocatoria CNA'}</h2>
              <p>{abierta ? 'Consulta las fechas vigentes antes de completar tu ficha de inscripción.' : 'Actualmente no se pudo confirmar una convocatoria habilitada para inscripción.'}</p>
              <div className="portal-panel-line" />
              <div className="portal-panel-stat"><span>Estado</span><strong>{abierta ? 'DISPONIBLE' : 'POR VERIFICAR'}</strong></div>
              <div className="portal-panel-stat"><span>Inicio</span><strong>{fechaLarga(convocatoria?.fechaInicio)}</strong></div>
              <div className="portal-panel-stat"><span>Cierre</span><strong>{fechaLarga(convocatoria?.fechaFin)}</strong></div>
              <div className="portal-panel-line" />
              <p className="mb-0 flex items-center gap-2"><CalendarDays size={15} className="text-amber-300" /> La disponibilidad se confirma con el sistema al iniciar el registro.</p>
            </aside>
          </div>
        </section>

        <section id="programas" className="portal-section">
          <div className="portal-section-heading">
            <small>Oferta formativa</small>
            <h2>Programas de estudio</h2>
            <p>Explora las alternativas publicadas por la institución. La disponibilidad mostrada procede del catálogo del sistema.</p>
          </div>
          {errorCatalogo ? (
            <div className="enroll-alert">No fue posible consultar el catálogo en este momento. Vuelve a intentarlo más tarde.</div>
          ) : cargando ? (
            <div className="portal-program-grid">{[1,2,3].map((item) => <div key={item} className="portal-program-card"><div className="skeleton h-11 w-11" /><div className="skeleton mt-5 h-4 w-2/3" /><div className="skeleton mt-3 h-3 w-full" /></div>)}</div>
          ) : programas.length === 0 ? (
            <div className="portal-program-card"><h3>Catálogo en actualización</h3><p>La institución aún no ha publicado programas disponibles para esta convocatoria.</p></div>
          ) : (
            <div className="portal-program-grid">
              {programas.map((programa, index) => {
                const Icon = PROGRAM_ICONS[index % PROGRAM_ICONS.length];
                return (
                  <article className="portal-program-card" key={programa.id}>
                    <span className="portal-program-icon"><Icon size={21} /></span>
                    <h3>{programa.nombre}</h3>
                    <p>{programa.descripcion || 'Programa disponible en el catálogo institucional.'}</p>
                    <Link to={'/inscripcion?programa=' + encodeURIComponent(programa.id)}>Seleccionar programa <ArrowRight size={14} /></Link>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="portal-section !pt-0">
          <div className="portal-section-heading">
            <small>Compromiso institucional</small>
            <h2>Un proceso claro desde el primer paso.</h2>
          </div>
          <div className="portal-feature-grid">
            {FEATURES.map(({ icon: Icon, title, body }) => (
              <article className="portal-feature" key={title}>
                <span className="portal-feature-icon"><Icon size={19} /></span>
                <div><h3>{title}</h3><p>{body}</p></div>
              </article>
            ))}
          </div>
        </section>

        <section id="proceso" className="portal-section !pt-0">
          <div className="portal-section-heading">
            <small>Etapas de inscripción</small>
            <h2>Cuatro pasos para registrar tu ficha.</h2>
            <p>Prepara tus datos y sigue las indicaciones del formulario digital.</p>
          </div>
          <div className="portal-steps">
            {STEPS.map((step, index) => (
              <article className="portal-step" key={step.title}>
                <span className="portal-step-number">ETAPA 0{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="consultas" className="portal-section !pt-0">
          <div className="portal-section-heading">
            <small>Centro de ayuda</small>
            <h2>Preguntas frecuentes</h2>
          </div>
          <div className="mx-auto max-w-4xl space-y-3">
            {FAQ.map(([question, answer]) => (
              <details key={question} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <summary className="cursor-pointer text-sm font-extrabold text-slate-800">{question}</summary>
                <p className="mb-0 mt-3 text-xs leading-7 text-slate-600">{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="portal-section !pt-0">
          <div className="portal-cta">
            <div><h2>¿Listo para completar tu inscripción?</h2><p>Accede al formulario y sigue cada etapa hasta recibir tu código de registro.</p></div>
            <Link to="/inscripcion" className="portal-primary-link">Ir al formulario <ArrowRight size={16} /></Link>
          </div>
        </section>
      </main>

      <footer className="portal-footer">
        <div className="portal-footer-inner">
          <span>© {new Date().getFullYear()} IESTP “Andrés Avelino Cáceres Dorregaray” · CNA</span>
          <span>Portal institucional de inscripción y registro de postulantes</span>
        </div>
      </footer>
    </div>
  );
}

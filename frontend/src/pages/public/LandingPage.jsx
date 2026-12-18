import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, BookOpen, CalendarDays, CheckCircle2,
  Compass, GraduationCap, Landmark, LockKeyhole, ShieldCheck, Users,
} from 'lucide-react';
import { listarProgramas, obtenerConvocatoria } from '../../services/publicInscripcionService';

const PROGRAM_ICONS = [GraduationCap, BookOpen, Landmark, Compass, ShieldCheck];

function fechaLarga(value) {
  if (!value) return 'Por confirmar';
  const date = new Date(value + 'T00:00:00');
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'long', year: 'numeric' }).format(date);
}

const PASOS = [
  { numero: '01', titulo: 'Prepara tu documento', detalle: 'Ten disponible tu DNI y verifica que tus datos estén actualizados.' },
  { numero: '02', titulo: 'Completa tu ficha', detalle: 'Registra tu información académica, de contacto y el programa elegido.' },
  { numero: '03', titulo: 'Confirma el envío', detalle: 'Revisa el resumen y envía la solicitud durante la convocatoria vigente.' },
  { numero: '04', titulo: 'Conserva tu código', detalle: 'Guarda el identificador que recibirás como constancia de recepción.' },
];

const AYUDA = [
  ['¿Qué necesito para registrarme?', 'Tu DNI, un celular de contacto, el colegio de procedencia y el programa de estudio que deseas seleccionar.'],
  ['¿Qué sucede si la consulta de identidad no responde?', 'El formulario permite completar nombres y apellidos manualmente cuando el proveedor de identidad no está disponible.'],
  ['¿El código de registro es un certificado?', 'No. El código confirma la recepción de tu ficha. No acredita la culminación de estudios ni reemplaza un certificado académico.'],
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
    <div className="atlas-site">
      <div className="atlas-ribbon">
        <span>IESTP ANDRÉS AVELINO CÁCERES DORREGARAY</span>
        <span className="atlas-ribbon-center">CENTRO DE NIVELACIÓN ACADÉMICA <i /> HUANCAYO · PERÚ</span>
        <span className="atlas-ribbon-code">SISTEMA CNA / 2026</span>
      </div>

      <header className="atlas-nav">
        <div className="atlas-nav-inner">
          <Link to="/" className="atlas-brand" aria-label="Inicio del portal CNA">
            <span className="atlas-brand-seal">
              <img src="/images/logo-institucion.png" alt="Logotipo institucional" />
            </span>
            <span className="atlas-brand-copy">
              <strong>CNA<span>/</span></strong>
              <small>RUTA ACADÉMICA</small>
            </span>
          </Link>

          <nav className="atlas-nav-links" aria-label="Navegación principal">
            <a href="#programas">Programas</a>
            <a href="#ruta">Cómo funciona</a>
            <a href="#ayuda">Centro de ayuda</a>
          </nav>

          <div className="atlas-nav-actions">
            <Link to="/login" className="atlas-admin-link"><LockKeyhole size={15} /> <span>Personal</span></Link>
            <Link to="/inscripcion" className="atlas-nav-cta">Inscribirme <ArrowUpRight size={16} /></Link>
          </div>
        </div>
      </header>

      <main>
        <section className="atlas-hero">
          <div className="atlas-hero-gridline" aria-hidden="true" />
          <div className="atlas-hero-inner">
            <div className="atlas-hero-copy">
              <div className="atlas-kicker"><span className="atlas-kicker-dot" /> PORTAL DE INGRESO <span className="atlas-kicker-rule" /> DOCUMENTO 01 — CNA</div>
              <h1>Tu siguiente<br />capítulo <em>empieza</em><br />aquí.</h1>
              <p className="atlas-hero-lead">
                Una ruta clara para iniciar tu proceso en el Centro de Nivelación Académica. Consulta los programas, prepara tus datos y registra tu ficha en línea.
              </p>
              <div className="atlas-hero-actions">
                <Link to="/inscripcion" className="atlas-button atlas-button-lime">Comenzar inscripción <ArrowRight size={17} /></Link>
                <a href="#programas" className="atlas-text-link">Conocer la oferta <ArrowUpRight size={16} /></a>
              </div>
              <div className="atlas-proofline">
                <span><CheckCircle2 size={15} /> Registro digital</span>
                <span><ShieldCheck size={15} /> Datos protegidos</span>
                <span><Users size={15} /> Atención institucional</span>
              </div>
            </div>

            <aside className="atlas-visual" aria-label="Información de convocatoria">
              <div className="atlas-visual-top">
                <span>MAPA DE INGRESO / 01</span>
                <span className="atlas-live"><i /> SISTEMA DE CONSULTA</span>
              </div>
              <div className="atlas-orbit-scene" aria-hidden="true">
                <div className="atlas-orbit atlas-orbit-one" />
                <div className="atlas-orbit atlas-orbit-two" />
                <div className="atlas-orbit atlas-orbit-three" />
                <div className="atlas-orbit-axis atlas-axis-horizontal" />
                <div className="atlas-orbit-axis atlas-axis-vertical" />
                <div className="atlas-orbit-core"><span>CNA</span><small>26</small></div>
                <span className="atlas-orbit-node atlas-node-a" />
                <span className="atlas-orbit-node atlas-node-b" />
                <span className="atlas-orbit-node atlas-node-c" />
                <span className="atlas-coordinate atlas-coordinate-a">12°04' S</span>
                <span className="atlas-coordinate atlas-coordinate-b">75°12' O</span>
                <span className="atlas-scene-caption">TRAYECTORIA / FORMACIÓN / FUTURO</span>
              </div>
              <div className="atlas-visual-bottom">
                <span>ESTADO DE CONVOCATORIA</span>
                <strong>{abierta ? 'RECEPCIÓN ACTIVA' : 'POR CONFIRMAR'}</strong>
              </div>
              <div className="atlas-visual-foot">
                <span>{convocatoria?.nombre || 'Convocatoria CNA'}</span>
                <span>{abierta ? 'DEL ' + fechaLarga(convocatoria.fechaInicio) : 'INFORMACIÓN NO DISPONIBLE'}</span>
              </div>
            </aside>
          </div>
          <div className="atlas-hero-foot">
            <span>UN PUNTO DE PARTIDA, MUCHAS POSIBILIDADES.</span>
            <span>DESLIZA PARA EXPLORAR <ArrowDownMark /></span>
          </div>
        </section>

        <section className="atlas-facts" aria-label="Información del proceso">
          <div className="atlas-fact"><span className="atlas-fact-number">01</span><div><strong>Una sola ficha</strong><small>Datos organizados en un formulario digital.</small></div></div>
          <div className="atlas-fact"><span className="atlas-fact-number">02</span><div><strong>Oferta institucional</strong><small>Programas consultados desde el catálogo CNA.</small></div></div>
          <div className="atlas-fact"><span className="atlas-fact-number">03</span><div><strong>Un código de registro</strong><small>Identificador para dar seguimiento a tu ficha.</small></div></div>
        </section>

        <section id="programas" className="atlas-section atlas-program-section">
          <div className="atlas-section-heading">
            <div>
              <span className="atlas-section-index">01 / OFERTA FORMATIVA</span>
              <h2>Elige el área<br /><em>que te mueve.</em></h2>
            </div>
            <p>Consulta los programas disponibles del Centro de Nivelación Académica. La lista se obtiene del catálogo institucional y se actualiza según la información publicada.</p>
          </div>

          {errorCatalogo ? (
            <div className="atlas-message atlas-message-error">No fue posible consultar los programas en este momento. Vuelve a intentarlo más tarde.</div>
          ) : cargando ? (
            <div className="atlas-program-list">
              {[1, 2, 3].map((item) => <div key={item} className="atlas-program-skeleton"><span /><i /><b /></div>)}
            </div>
          ) : programas.length === 0 ? (
            <div className="atlas-message">El catálogo no contiene programas disponibles por el momento. Consulta con la institución para conocer la próxima actualización.</div>
          ) : (
            <div className="atlas-program-grid">
              {programas.map((programa, index) => {
                const Icon = PROGRAM_ICONS[index % PROGRAM_ICONS.length];
                return (
                  <article className="atlas-program-card" key={programa.id}>
                    <div className="atlas-program-top"><span>PROGRAMA / {String(index + 1).padStart(2, '0')}</span><Icon size={19} /></div>
                    <h3>{programa.nombre}</h3>
                    <p>{programa.descripcion || 'Programa disponible en el catálogo institucional.'}</p>
                    <Link to={'/inscripcion?programa=' + encodeURIComponent(programa.id)} aria-label={'Inscribirme en ' + programa.nombre}>
                      Seleccionar esta ruta <ArrowUpRight size={16} />
                    </Link>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section id="ruta" className="atlas-route-section">
          <div className="atlas-route-inner">
            <div className="atlas-route-intro">
              <span className="atlas-section-index">02 / TU RECORRIDO</span>
              <h2>Cuatro pasos.<br /><em>Sin perder el norte.</em></h2>
              <p>El proceso está organizado para que sepas qué información necesitas y qué sucede después de enviar tu ficha.</p>
              <Link to="/inscripcion" className="atlas-button atlas-button-outline">Ir al formulario <ArrowRight size={16} /></Link>
            </div>
            <div className="atlas-route-steps">
              {PASOS.map((paso) => (
                <article className="atlas-route-step" key={paso.numero}>
                  <span>{paso.numero}</span>
                  <div><h3>{paso.titulo}</h3><p>{paso.detalle}</p></div>
                  <ArrowUpRight size={17} />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="atlas-values-section">
          <div className="atlas-values-header">
            <span className="atlas-section-index">03 / PRINCIPIOS DEL SERVICIO</span>
            <p>La información que necesitas, en un recorrido que puedes entender.</p>
          </div>
          <div className="atlas-values-grid">
            <article><span>01</span><h3>Claridad</h3><p>Indicaciones directas y una secuencia de registro fácil de seguir.</p></article>
            <article><span>02</span><h3>Integridad</h3><p>Validaciones para reducir errores en los datos que envías.</p></article>
            <article><span>03</span><h3>Acceso</h3><p>Un canal digital disponible desde distintos dispositivos.</p></article>
          </div>
        </section>

        <section id="ayuda" className="atlas-help-section">
          <div className="atlas-help-heading">
            <span className="atlas-section-index">04 / CENTRO DE AYUDA</span>
            <h2>Antes de empezar,<br /><em>resolvamos tus dudas.</em></h2>
          </div>
          <div className="atlas-faq-list">
            {AYUDA.map(([pregunta, respuesta], index) => (
              <details key={pregunta} className="atlas-faq-item">
                <summary><span>0{index + 1}</span><strong>{pregunta}</strong><i>+</i></summary>
                <p>{respuesta}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="atlas-final-cta">
          <div className="atlas-final-cta-mark" aria-hidden="true">C<span>/</span></div>
          <div><span className="atlas-section-index">TU SIGUIENTE PASO</span><h2>La ruta comienza<br /><em>con una decisión.</em></h2></div>
          <Link to="/inscripcion" className="atlas-button atlas-button-dark">Completar mi ficha <ArrowRight size={17} /></Link>
        </section>
      </main>

      <footer className="atlas-footer">
        <div className="atlas-footer-main">
          <div className="atlas-footer-brand"><strong>CNA<span>/</span></strong><small>Centro de Nivelación Académica</small></div>
          <p>IESTP “Andrés Avelino Cáceres Dorregaray”<br />Portal de inscripción y registro de postulantes.</p>
          <div className="atlas-footer-nav"><Link to="/login">Acceso administrativo <ArrowUpRight size={13} /></Link><a href="#programas">Programas</a></div>
        </div>
        <div className="atlas-footer-bottom"><span>© {new Date().getFullYear()} · IESTP AACD · CNA</span><span>PLATAFORMA INSTITUCIONAL / HUANCAYO, PERÚ</span></div>
      </footer>
    </div>
  );
}

function ArrowDownMark() {
  return <span className="atlas-down-mark" aria-hidden="true">↓</span>;
}

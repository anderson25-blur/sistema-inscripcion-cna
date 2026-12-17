import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight, Briefcase, BadgeCheck, Calculator, CalendarRange, ChevronDown, Cpu, FileCheck2,
  GraduationCap, HeartPulse, Lock, MapPin, MessageCircle, Play, ShieldCheck, Sparkles, Wrench, X, Zap,
} from 'lucide-react';
import { listarProgramas, obtenerConvocatoria } from '../../services/publicInscripcionService';
import { WhatsAppIcon } from '../../components/common/Icons';
import { urlVideoPara } from '../../config/videosProgramas';

const WHATSAPP = (import.meta.env.VITE_WHATSAPP_NUMERO || '').replace(/\D/g, '');
const DIRECCION = import.meta.env.VITE_DIRECCION_INSTITUTO || '';
const ANIO = new Date().getFullYear();

const ICONOS_PROGRAMA = [
  { clave: 'computaci', icono: Cpu },
  { clave: 'administra', icono: Briefcase },
  { clave: 'enfermer', icono: HeartPulse },
  { clave: 'contabil', icono: Calculator },
  { clave: 'mec', icono: Wrench },
];

const BENEFICIOS = [
  { icono: GraduationCap, titulo: 'Formación técnica', texto: 'Cinco programas para que elijas la carrera que quieres estudiar y te prepares para el instituto.' },
  { icono: ShieldCheck, titulo: 'Identidad validada', texto: 'Tus nombres y apellidos se recuperan automáticamente desde RENIEC. No tienes que escribirlos.' },
  { icono: Zap, titulo: 'Inscripción en minutos', texto: 'Todo el proceso se completa en línea, desde tu celular o computadora.' },
  { icono: FileCheck2, titulo: 'Constancia digital', texto: 'Al terminar recibes un código de inscripción como comprobante de tu registro.' },
  { icono: MessageCircle, titulo: 'Consultas directas', texto: 'Resuelve tus dudas con la secretaría académica por los canales oficiales.' },
  { icono: BadgeCheck, titulo: 'Totalmente gratuito', texto: 'La inscripción no tiene costo. Solo necesitas tu DNI y un celular activo.' },
];

const PASOS = [
  { titulo: 'Elige tu carrera', texto: 'Mira el video y los detalles del programa que te interesa.' },
  { titulo: 'Pulsa "Matricularme"', texto: 'El formulario se abre con tu carrera ya seleccionada.' },
  { titulo: 'Ingresa tu DNI', texto: 'Tus nombres se completan automáticamente con RENIEC.' },
  { titulo: 'Recibe tu constancia', texto: 'Guarda el código que aparece en pantalla como comprobante.' },
];

const REQUISITOS = [
  'DNI vigente de 8 dígitos',
  'Celular activo con WhatsApp',
  'Nombre de tu colegio de procedencia',
  'Elegir una de las carreras disponibles',
];

function iconoPrograma(nombre) {
  const n = (nombre || '').toLowerCase();
  return ICONOS_PROGRAMA.find((item) => n.includes(item.clave))?.icono ?? GraduationCap;
}

function formatearFecha(fecha) {
  if (!fecha) return '';
  return new Date(`${fecha}T00:00:00`).toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' });
}

function Seccion({ id, eyebrow, titulo, texto, children }) {
  return (
    <section id={id} className="scroll-mt-24 px-4 py-16 sm:px-6 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5 }}
          className="mx-auto mb-10 max-w-2xl text-center"
        >
          <p className="eyebrow">{eyebrow}</p>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-navy sm:text-4xl">{titulo}</h2>
          {texto ? <p className="mt-3 text-sm leading-6 text-slate-500 sm:text-base">{texto}</p> : null}
        </motion.div>
        {children}
      </div>
    </section>
  );
}

function ModalPrograma({ programa, onCerrar }) {
  const Icono = iconoPrograma(programa.nombre);
  const urlVideo = urlVideoPara(programa.nombre);

  useEffect(() => {
    const alPresionar = (event) => {
      if (event.key === 'Escape') onCerrar();
    };
    document.addEventListener('keydown', alPresionar);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', alPresionar);
      document.body.style.overflow = '';
    };
  }, [onCerrar]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={programa.nombre}
      onClick={onCerrar}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/70 p-4 backdrop-blur-sm"
    >
      <motion.div
        onClick={(event) => event.stopPropagation()}
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12 }}
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-lift"
      >
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar"
          className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-navy shadow ring-1 ring-line hover:bg-white"
        >
          <X size={18} />
        </button>

        {urlVideo ? (
          <div className="aspect-video w-full bg-navy">
            <iframe
              className="h-full w-full"
              src={urlVideo}
              title={`Video: ${programa.nombre}`}
              allow="accelerometer; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-navy to-navy-royal text-white">
            <Play size={36} className="text-gold-soft" />
            <p className="text-sm font-semibold">Video de presentación próximamente</p>
          </div>
        )}

        <div className="p-6 sm:p-8">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-gold-pale text-gold">
            <Icono size={22} />
          </span>
          <h3 className="mt-4 font-display text-2xl font-extrabold text-navy">{programa.nombre}</h3>
          <p className="mt-3 text-sm leading-6 text-slate-600">{programa.descripcion}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link to={`/inscripcion?programa=${programa.id}`} className="btn-primary flex-1 !py-3 text-base">
              Matricularme en esta carrera <ArrowRight size={17} />
            </Link>
            <button type="button" onClick={onCerrar} className="btn-ghost flex-1 !py-3">
              Seguir explorando
            </button>
          </div>
          <p className="mt-4 text-center text-xs font-semibold text-emerald-600">Inscripción gratuita</p>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function LandingPage() {
  const [programas, setProgramas] = useState(null);
  const [errorProgramas, setErrorProgramas] = useState(false);
  const [convocatoria, setConvocatoria] = useState(null);
  const [abierta, setAbierta] = useState(0);
  const [seleccionado, setSeleccionado] = useState(null);

  const cerrarModal = useCallback(() => setSeleccionado(null), []);

  useEffect(() => {
    listarProgramas()
      .then(setProgramas)
      .catch(() => {
        setErrorProgramas(true);
        setProgramas([]);
      });
    obtenerConvocatoria()
      .then(setConvocatoria)
      .catch(() => setConvocatoria(null));
  }, []);

  const preguntas = [
    { p: '¿La inscripción tiene algún costo?', r: 'No. La inscripción es gratuita. Solo necesitas tu DNI y un número de celular activo.' },
    { p: '¿Necesito crear una cuenta?', r: 'No. Basta con tu DNI y tu celular. Tus nombres se completan automáticamente.' },
    { p: '¿Cuándo puedo inscribirme?', r: convocatoria
        ? `Durante ${convocatoria.nombre}, del ${formatearFecha(convocatoria.fechaInicio)} al ${formatearFecha(convocatoria.fechaFin)}.`
        : 'Consulta las fechas vigentes con la secretaría académica del instituto.' },
    { p: '¿Puedo inscribirme en más de un programa?', r: 'Cada DNI puede registrar una inscripción por convocatoria. El sistema rechaza los registros duplicados.' },
    { p: '¿Por qué no puedo abrir una nueva convocatoria?', r: 'Solo puede estar abierta una convocatoria a la vez. Se habilita la siguiente cuando termina la vigente.' },
    { p: '¿Mis datos están seguros?', r: 'Tus datos se usan únicamente para el proceso de admisión del Centro de Nivelación Académica.' },
    { p: '¿Qué pasa si RENIEC no encuentra mi DNI?', r: 'Puedes completar tus nombres manualmente en la ficha. Si el problema continúa, comunícate con secretaría.' },
  ];

  return (
    <div className="min-h-screen bg-mist bg-[url('/images/pattern-grid.svg')] text-slate-700">
      <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-2.5 sm:px-6">
          <a href="#inicio" className="flex min-w-0 items-center gap-3">
            <img src="/images/logo-institucion.png" alt="Logo del IESTP Andrés Avelino Cáceres Dorregaray" className="h-12 w-auto shrink-0 sm:h-14" />
            <div className="min-w-0 leading-tight">
              <p className="truncate font-display text-xs font-extrabold uppercase tracking-wide text-navy sm:text-sm">IESTP Andrés Avelino Cáceres Dorregaray</p>
              <p className="truncate text-[11px] font-semibold uppercase tracking-[0.18em] text-gold sm:text-xs">Centro de Nivelación Académica</p>
            </div>
          </a>
          <nav className="ml-auto hidden items-center gap-6 text-sm font-semibold text-navy lg:flex">
            <a href="#programas" className="transition hover:text-gold">Carreras</a>
            <a href="#beneficios" className="transition hover:text-gold">Beneficios</a>
            <a href="#requisitos" className="transition hover:text-gold">Cómo inscribirte</a>
            <a href="#preguntas" className="transition hover:text-gold">Preguntas</a>
          </nav>
          <Link to="/inscripcion" className="btn-primary ml-auto !py-2 lg:ml-0">
            Matricularme <ArrowRight size={15} />
          </Link>
        </div>
      </header>

      <main>
        <section id="inicio" className="relative overflow-hidden bg-navy text-white">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-40"
            style={{ backgroundImage: "url('/images/estudiantes.jpg')" }}
            aria-hidden="true"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/85 to-navy/50" aria-hidden="true" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_10%,rgba(245,158,11,0.25),transparent_40%),radial-gradient(circle_at_5%_95%,rgba(29,78,216,0.4),transparent_50%)]" />
          <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/20 px-3 py-1 text-xs font-semibold text-gold-soft ring-1 ring-gold/40">
                <Sparkles size={13} /> {convocatoria ? 'Matrícula abierta · Gratuita' : 'Centro de Nivelación Académica'}
              </span>
              <h1 className="mt-5 font-display text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
                Empieza tu <span className="text-gold-soft">carrera técnica</span> hoy
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-white/75">
                Elige entre cinco programas, mira el video de cada carrera y matricúlate en línea en minutos. La inscripción es gratuita.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href="#programas" className="btn-gold !py-3 !px-6 text-base">
                  Explorar carreras <ArrowRight size={17} />
                </a>
                <Link to="/inscripcion" className="btn !py-3 !px-6 text-base bg-white/10 text-white ring-1 ring-white/30 hover:bg-white/20">
                  Ir directo a matrícula
                </Link>
              </div>
              {convocatoria ? (
                <p className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs text-white/85">
                  <CalendarRange size={14} className="text-gold-soft" />
                  {convocatoria.nombre}: del {formatearFecha(convocatoria.fechaInicio)} al {formatearFecha(convocatoria.fechaFin)}
                </p>
              ) : null}
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.1 }} className="grid content-center gap-4 sm:grid-cols-2">
              {[
                { valor: programas ? String(programas.length) : '…', etiqueta: 'carreras técnicas' },
                { valor: 'Gratis', etiqueta: 'inscripción sin costo' },
                { valor: 'En línea', etiqueta: 'proceso desde tu celular' },
                { valor: 'Digital', etiqueta: 'constancia de matrícula' },
              ].map((dato) => (
                <div key={dato.etiqueta} className="rounded-2xl bg-white/10 p-5 ring-1 ring-white/15 backdrop-blur">
                  <p className="font-display text-3xl font-extrabold text-gold-soft">{dato.valor}</p>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-white/70">{dato.etiqueta}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        <Seccion id="programas" eyebrow="Oferta académica" titulo="Elige tu carrera" texto="Mira el video de presentación, conoce el programa y matricúlate con un solo clic.">
          {programas === null ? (
            <p className="text-center text-sm text-slate-500">Cargando carreras…</p>
          ) : errorProgramas ? (
            <p className="text-center text-sm text-rose-600">No pudimos cargar las carreras. Recarga la página para intentarlo de nuevo.</p>
          ) : programas.length === 0 ? (
            <p className="text-center text-sm text-slate-500">Por ahora no hay carreras disponibles.</p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {programas.map((programa, i) => {
                const Icono = iconoPrograma(programa.nombre);
                return (
                  <motion.article
                    key={programa.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                    className="card group flex flex-col p-6 transition hover:-translate-y-1 hover:shadow-lift"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="grid h-12 w-12 place-items-center rounded-xl bg-gold-pale text-gold transition group-hover:bg-gold group-hover:text-white">
                        <Icono size={22} />
                      </span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">Gratuito</span>
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold text-navy">{programa.nombre}</h3>
                    <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-slate-500">{programa.descripcion}</p>
                    <div className="mt-5 grid gap-2 sm:grid-cols-2">
                      <button type="button" onClick={() => setSeleccionado(programa)} className="btn-ghost !py-2.5 text-sm">
                        <Play size={15} /> Ver video
                      </button>
                      <Link to={`/inscripcion?programa=${programa.id}`} className="btn-primary !py-2.5 text-sm">
                        Matricularme <ArrowRight size={15} />
                      </Link>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </Seccion>

        <div className="bg-white">
          <Seccion id="beneficios" eyebrow="¿Por qué elegirnos?" titulo="Estudia sin preocupaciones">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {BENEFICIOS.map((b, i) => (
                <motion.div
                  key={b.titulo}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className="card p-6"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-navy text-gold-soft">
                    <b.icono size={20} />
                  </span>
                  <h3 className="mt-4 font-display text-base font-bold text-navy">{b.titulo}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-slate-500">{b.texto}</p>
                </motion.div>
              ))}
            </div>
          </Seccion>
        </div>

        <Seccion id="requisitos" eyebrow="Paso a paso" titulo="Matricularte es muy sencillo">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card p-6 sm:p-8">
              <ol className="space-y-6">
                {PASOS.map((paso, i) => (
                  <li key={paso.titulo} className="flex gap-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold font-display text-sm font-bold text-white shadow-md">
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-display text-base font-bold text-navy">{paso.titulo}</p>
                      <p className="mt-0.5 text-sm text-slate-500">{paso.texto}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="card flex flex-col p-6 sm:p-8">
              <p className="font-display text-lg font-bold text-navy">Lo que necesitas</p>
              <ul className="mt-5 space-y-3">
                {REQUISITOS.map((r) => (
                  <li key={r} className="flex items-start gap-3 text-sm text-slate-600">
                    <BadgeCheck size={18} className="mt-0.5 shrink-0 text-emerald-500" />
                    {r}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-8">
                <Link to="/inscripcion" className="btn-primary w-full !py-3 text-base">
                  Matricularme ahora <ArrowRight size={17} />
                </Link>
              </div>
            </div>
          </div>
        </Seccion>

        <div className="bg-white">
          <Seccion id="preguntas" eyebrow="Preguntas frecuentes" titulo="Resolvemos tus dudas">
            <div className="mx-auto max-w-3xl divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
              {preguntas.map((item, i) => {
                const expandida = abierta === i;
                return (
                  <div key={item.p}>
                    <button
                      type="button"
                      onClick={() => setAbierta(expandida ? -1 : i)}
                      aria-expanded={expandida}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-mist"
                    >
                      <span className="font-semibold text-navy">{item.p}</span>
                      <ChevronDown size={18} className={`shrink-0 text-gold transition-transform ${expandida ? 'rotate-180' : ''}`} />
                    </button>
                    {expandida ? <p className="px-5 pb-5 text-sm leading-6 text-slate-500">{item.r}</p> : null}
                  </div>
                );
              })}
            </div>
          </Seccion>
        </div>

        <section className="px-4 pb-16 sm:px-6">
          <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-navy px-6 py-12 text-center text-white shadow-lift sm:px-12">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,158,11,0.3),transparent_45%)]" />
            <div className="relative">
              <h2 className="font-display text-3xl font-extrabold sm:text-4xl">Tu futuro técnico empieza con una decisión</h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-white/75 sm:text-base">
                Gratis, en línea y en minutos. Ten a la mano tu DNI y tu número de celular.
              </p>
              <Link to="/inscripcion" className="btn-gold mt-7 !py-3 !px-7 text-base">
                Matricularme ahora <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-white px-4 py-10 sm:px-6">
        <div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-3">
          <div>
            <p className="font-display text-sm font-extrabold uppercase text-navy">IESTP Andrés Avelino Cáceres Dorregaray</p>
            <p className="mt-1 text-xs text-slate-500">Centro de Nivelación Académica</p>
          </div>
          <div className="space-y-2 text-sm text-slate-600">
            {DIRECCION ? (
              <p className="flex items-start gap-2"><MapPin size={16} className="mt-0.5 shrink-0 text-gold" /> {DIRECCION}</p>
            ) : null}
            {WHATSAPP ? (
              <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-semibold text-emerald-600 hover:underline">
                <WhatsAppIcon size={16} /> Escríbenos por WhatsApp
              </a>
            ) : null}
          </div>
          <div className="flex flex-col gap-2 text-sm sm:items-end">
            <Link to="/inscripcion" className="font-semibold text-navy hover:text-gold">Matricularme</Link>
            <Link to="/login" className="inline-flex items-center gap-1.5 text-slate-500 hover:text-navy"><Lock size={14} /> Acceso administrativo</Link>
          </div>
        </div>
        <p className="mx-auto mt-8 max-w-7xl border-t border-line pt-6 text-xs text-slate-400">© {ANIO} IESTP Andrés Avelino Cáceres Dorregaray. Todos los derechos reservados.</p>
      </footer>

      <AnimatePresence>
        {seleccionado ? <ModalPrograma programa={seleccionado} onCerrar={cerrarModal} /> : null}
      </AnimatePresence>
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  BellRing,
  Briefcase,
  Calculator,
  CalendarRange,
  CheckCircle2,
  ChevronDown,
  Cpu,
  GraduationCap,
  HeartPulse,
  Lock,
  MapPin,
  MessageCircle,
  Play,
  QrCode,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import AsistenteIA from '../../components/common/AsistenteIA';
import { listarProgramas, obtenerConvocatoria } from '../../services/publicInscripcionService';
import { WhatsAppIcon } from '../../components/common/Icons';
import { urlVideoPara } from '../../config/videosProgramas';

const WHATSAPP = (import.meta.env.VITE_WHATSAPP_NUMERO || '').replace(/\D/g, '');
const DIRECCION = import.meta.env.VITE_DIRECCION_INSTITUTO || '';
const ANIO = new Date().getFullYear();

const ICONOS_PROGRAMA = [
  { clave: 'computaci', icono: Cpu, gradiente: 'from-cyanx to-indigo-600' },
  { clave: 'administra', icono: Briefcase, gradiente: 'from-indigo-500 to-iris' },
  { clave: 'enfermer', icono: HeartPulse, gradiente: 'from-emerald-500 to-cyanx' },
  { clave: 'contabil', icono: Calculator, gradiente: 'from-iris to-indigo-600' },
  { clave: 'mec', icono: Wrench, gradiente: 'from-sky-500 to-indigo-600' },
];

const VENTAJAS = [
  {
    icono: ShieldCheck,
    titulo: 'Validación instantánea RENIEC',
    texto: 'Solo ingresa los 8 dígitos de tu DNI y recuperamos tus nombres y apellidos automáticamente.',
  },
  {
    icono: Zap,
    titulo: 'Asistente guiado en 3 pasos',
    texto: 'Un formulario claro, moderno y rápido diseñado para completarse desde el celular en menos de 2 minutos.',
  },
  {
    icono: BellRing,
    titulo: 'Confirmación al instante',
    texto: 'Al finalizar tu registro recibirás en pantalla la notificación inmediata de que ya estás matriculado.',
  },
  {
    icono: GraduationCap,
    titulo: '5 carreras de nivelación',
    texto: 'Elige la especialidad técnica que impulsa tu futuro profesional en el instituto.',
  },
  {
    icono: MessageCircle,
    titulo: 'Acompañamiento directo',
    texto: 'Resuelve tus consultas directamente con secretaría académica por WhatsApp o de forma presencial.',
  },
  {
    icono: BadgeCheck,
    titulo: 'Matrícula 100% gratuita',
    texto: 'El proceso de inscripción al Centro de Nivelación Académica no tiene ningún costo.',
  },
];

const RUTA = [
  {
    num: '01',
    titulo: 'Valida tu DNI',
    texto: 'Digita tu documento de identidad para verificar y autocompletar tus datos personales.',
  },
  {
    num: '02',
    titulo: 'Colegio y contacto',
    texto: 'Busca tu colegio de procedencia en el padrón oficial y registra tu WhatsApp activo.',
  },
  {
    num: '03',
    titulo: 'Elige carrera y confirma',
    texto: 'Selecciona tu programa técnico y recibe al instante tu confirmación de matrícula.',
  },
];

const REQUISITOS = [
  'Documento Nacional de Identidad (DNI) de 8 dígitos',
  'Número de celular personal activo (WhatsApp)',
  'Nombre del colegio secundario de procedencia',
  'Seleccionar una de las carreras técnicas disponibles',
];

function estiloPrograma(nombre) {
  const n = (nombre || '').toLowerCase();
  return ICONOS_PROGRAMA.find((item) => n.includes(item.clave)) ?? {
    icono: GraduationCap,
    gradiente: 'from-cyanx to-iris',
  };
}

function formatearFecha(fecha) {
  if (!fecha) return '';
  return new Date(`${fecha}T00:00:00`).toLocaleDateString('es-PE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function Seccion({ id, kicker, titulo, texto, dark = false, children }) {
  return (
    <section id={id} className={`scroll-mt-24 px-4 py-16 sm:px-6 lg:py-20 ${dark ? 'hero-mesh text-white' : ''}`}>
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.45 }}
          className="mx-auto mb-12 max-w-2xl text-center"
        >
          <p className={`text-xs font-bold uppercase tracking-[0.22em] ${dark ? 'text-cyanx-light' : 'text-cyanx-dark'}`}>
            {kicker}
          </p>
          <h2 className={`mt-2 font-display text-3xl font-bold sm:text-4xl ${dark ? 'text-white' : 'text-ink'}`}>
            {titulo}
          </h2>
          {texto ? (
            <p className={`mt-3 text-sm leading-6 sm:text-base ${dark ? 'text-slate-300' : 'text-slate-500'}`}>
              {texto}
            </p>
          ) : null}
        </motion.div>
        {children}
      </div>
    </section>
  );
}

function ModalPrograma({ programa, onCerrar }) {
  const { icono: Icono, gradiente } = estiloPrograma(programa.nombre);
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-deep/80 p-4 backdrop-blur-md"
    >
      <motion.div
        onClick={(event) => event.stopPropagation()}
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12 }}
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-elevated"
      >
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar"
          className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full bg-ink/80 text-white backdrop-blur transition hover:bg-ink"
        >
          <X size={18} />
        </button>

        {urlVideo ? (
          <div className="aspect-video w-full bg-ink">
            <iframe
              className="h-full w-full"
              src={urlVideo}
              title={`Video: ${programa.nombre}`}
              allow="accelerometer; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="hero-mesh flex aspect-video w-full flex-col items-center justify-center gap-2 text-white">
            <Play size={36} className="text-cyanx-light" />
            <p className="text-sm font-semibold">Video informativo próximamente</p>
          </div>
        )}

        <div className="p-6 sm:p-8">
          <span className={`grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-sm ${gradiente}`}>
            <Icono size={22} />
          </span>
          <h3 className="mt-4 font-display text-2xl font-bold text-ink">{programa.nombre}</h3>
          <p className="mt-2.5 text-sm leading-6 text-slate-600">{programa.descripcion}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link to={`/inscripcion?programa=${programa.id}`} className="btn-cyan flex-1 !py-3 text-base">
              Inscribirme en esta carrera <ArrowRight size={17} />
            </Link>
            <button type="button" onClick={onCerrar} className="btn-outline flex-1 !py-3">
              Seguir explorando
            </button>
          </div>
          <p className="mt-4 text-center text-xs font-semibold text-emerald-600">
            Inscripción 100% gratuita · Confirmación inmediata
          </p>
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
  const [pasoGuia, setPasoGuia] = useState(0);
  const [iaTrigger, setIaTrigger] = useState(0);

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
    {
      p: '¿La inscripción al CNA tiene algún costo?',
      r: 'No. La matrícula en el Centro de Nivelación Académica es completamente gratuita. Solo necesitas tu DNI y un celular activo.',
    },
    {
      p: '¿Qué recibo al terminar mi inscripción?',
      r: 'Al confirmar tus datos, el sistema valida tu registro y te muestra inmediatamente en pantalla la notificación de confirmación de que ya estás inscrito y matriculado.',
    },
    {
      p: '¿En qué fechas está habilitada la matrícula?',
      r: convocatoria
        ? `Actualmente se encuentra abierta ${convocatoria.nombre}, desde el ${formatearFecha(convocatoria.fechaInicio)} hasta el ${formatearFecha(convocatoria.fechaFin)}.`
        : 'Consulta las fechas vigentes de convocatoria con la secretaría académica del instituto.',
    },
    {
      p: '¿Puedo inscribirme en más de un programa a la vez?',
      r: 'Cada postulante puede registrar una matrícula por convocatoria activa usando su DNI.',
    },
    {
      p: '¿Qué ocurre si RENIEC no encuentra mi DNI automáticamente?',
      r: 'El asistente habilita el ingreso manual de tus nombres y apellidos para que puedas completar tu matrícula sin contratiempos.',
    },
    {
      p: '¿Mis datos personales están protegidos?',
      r: 'Sí. Tu información se utiliza exclusivamente para el proceso académico de admisión y nivelación del IESTP.',
    },
  ];

  return (
    <div className="min-h-screen bg-surface text-slate-700">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/95 text-white backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
          <a href="#inicio" className="flex min-w-0 items-center gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white p-1 ring-1 ring-cyanx/40">
              <img
                src="/images/logo-institucion.png"
                alt="Logo del IESTP Andrés Avelino Cáceres Dorregaray"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate font-display text-xs font-bold uppercase tracking-wide text-white sm:text-sm">
                IESTP Andrés Avelino Cáceres Dorregaray
              </p>
              <p className="truncate text-[11px] font-semibold uppercase tracking-[0.2em] text-cyanx-light">
                Centro de Nivelación Académica
              </p>
            </div>
          </a>

          <nav className="ml-auto hidden items-center gap-6 text-sm font-medium text-slate-300 lg:flex">
            <a href="#programas" className="transition hover:text-cyanx-light">Carreras</a>
            <a href="#ventajas" className="transition hover:text-cyanx-light">Ventajas</a>
            <a href="#ruta" className="transition hover:text-cyanx-light">Guía didáctica</a>
            <Link to="/verificar" className="inline-flex items-center gap-1 transition hover:text-cyanx-light"><QrCode size={14} /> Verificar QR</Link>
            <a href="#preguntas" className="transition hover:text-cyanx-light">Preguntas</a>
          </nav>

          <div className="ml-auto flex items-center gap-2.5 lg:ml-4">
            <Link
              to="/login"
              className="hidden items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10 sm:inline-flex"
            >
              <Lock size={14} className="text-iris-light" /> Intranet
            </Link>
            <Link to="/inscripcion" className="btn-cyan !py-2">
              Matricularme <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section id="inicio" className="hero-mesh relative overflow-hidden text-white">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
              <div className="inline-flex items-center gap-2 rounded-full border border-cyanx/35 bg-cyanx/10 px-3.5 py-1.5 text-xs font-semibold text-cyanx-light">
                <Sparkles size={13} />
                <span>{convocatoria ? `Convocatoria activa · ${convocatoria.nombre}` : 'Admisión Digital CNA'}</span>
              </div>

              <h1 className="mt-5 font-display text-4xl font-bold leading-[1.08] sm:text-5xl lg:text-[54px]">
                Impulsa tu ingreso a la{' '}
                <span className="bg-gradient-to-r from-cyanx-light via-sky-300 to-iris-light bg-clip-text text-transparent">
                  formación técnica
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-slate-300">
                Explora las carreras del IESTP Andrés Avelino Cáceres Dorregaray y completa tu matrícula en el Centro de
                Nivelación Académica en tres simples pasos, con validación automática RENIEC.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link to="/inscripcion" className="btn-cyan !px-6 !py-3.5 text-base">
                  Iniciar inscripción <ArrowRight size={18} />
                </Link>
                <button
                  type="button"
                  onClick={() => setIaTrigger((n) => n + 1)}
                  className="btn border border-cyanx/40 bg-cyanx/10 !px-5 !py-3.5 text-base text-cyanx-light hover:bg-cyanx/20"
                >
                  <Sparkles size={17} /> Orientador IA
                </button>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-3 border-t border-white/10 pt-6">
                <div>
                  <p className="font-display text-2xl font-bold text-cyanx-light num">{programas ? programas.length : '5'}</p>
                  <p className="text-xs text-slate-400">Carreras técnicas</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-white">S/ 0</p>
                  <p className="text-xs text-slate-400">Costo de matrícula</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-iris-light">3 pasos</p>
                  <p className="text-xs text-slate-400">Registro guiado</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="relative"
            >
              <div className="overflow-hidden rounded-3xl border border-white/15 bg-ink-soft/70 p-2 shadow-elevated backdrop-blur">
                <img
                  src="/images/hero-tech.jpg"
                  alt="Campus tecnológico del Centro de Nivelación Académica"
                  className="aspect-[16/10] w-full rounded-2xl object-cover"
                />
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-md">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-cyanx/20 text-cyanx-light">
                    <CalendarRange size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Periodo vigente</p>
                    <p className="truncate text-xs font-semibold text-white">
                      {convocatoria
                        ? `${formatearFecha(convocatoria.fechaInicio)} – ${formatearFecha(convocatoria.fechaFin)}`
                        : 'Consultar secretaría académica'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-md">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-iris/20 text-iris-light">
                    <CheckCircle2 size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Respuesta</p>
                    <p className="truncate text-xs font-semibold text-white">Notificación inmediata de matrícula</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        <Seccion
          id="programas"
          kicker="Oferta formativa"
          titulo="Carreras disponibles en el CNA"
          texto="Conoce cada especialidad, mira su video de presentación y selecciona la carrera en la que deseas matricularte."
        >
          {programas === null ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="panel p-6">
                  <div className="skeleton h-12 w-12 rounded-2xl" />
                  <div className="skeleton mt-4 h-6 w-2/3" />
                  <div className="skeleton mt-3 h-14 w-full" />
                </div>
              ))}
            </div>
          ) : errorProgramas ? (
            <p className="text-center text-sm text-rose-600">
              No pudimos cargar las carreras en este momento. Intenta recargar la página.
            </p>
          ) : programas.length === 0 ? (
            <p className="text-center text-sm text-slate-500">Por ahora no hay programas activos disponibles.</p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {programas.map((programa, i) => {
                const { icono: Icono, gradiente } = estiloPrograma(programa.nombre);
                return (
                  <motion.article
                    key={programa.id}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                    className="panel group flex flex-col justify-between p-6 transition hover:-translate-y-1 hover:border-cyanx/40 hover:shadow-elevated"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className={`grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-sm ${gradiente}`}>
                          <Icono size={22} />
                        </span>
                        <span className="rounded-full bg-cyanx-pale px-3 py-1 text-[11px] font-bold text-cyanx-dark">
                          Matrícula abierta
                        </span>
                      </div>
                      <h3 className="mt-5 font-display text-xl font-bold text-ink">{programa.nombre}</h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">{programa.descripcion}</p>
                    </div>

                    <div className="mt-6 flex items-center gap-2.5 border-t border-line pt-4">
                      <button
                        type="button"
                        onClick={() => setSeleccionado(programa)}
                        className="btn-outline flex-1 !py-2.5 text-xs sm:text-sm"
                      >
                        <Play size={14} className="text-iris" /> Presentación
                      </button>
                      <Link to={`/inscripcion?programa=${programa.id}`} className="btn-ink flex-1 !py-2.5 text-xs sm:text-sm">
                        Matricularme <ArrowRight size={14} />
                      </Link>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </Seccion>

        <Seccion
          id="ventajas"
          dark
          kicker="Plataforma renovada"
          titulo="Experiencia ágil y sin complicaciones"
          texto="Diseñada para que completes tu inscripción en minutos desde cualquier dispositivo."
        >
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {VENTAJAS.map((v, i) => (
              <motion.div
                key={v.titulo}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md transition hover:border-cyanx/40 hover:bg-white/[0.08]"
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-cyanx/25 to-iris/25 text-cyanx-light ring-1 ring-white/10">
                  <v.icono size={20} />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-white">{v.titulo}</h3>
                <p className="mt-1.5 text-sm leading-6 text-slate-300">{v.texto}</p>
              </motion.div>
            ))}
          </div>
        </Seccion>

        <Seccion id="ruta" kicker="Guía didáctica interactiva" titulo="¿Cómo completar tu matrícula?">
          <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                {RUTA.map((paso, idx) => {
                  const active = pasoGuia === idx;
                  return (
                    <button
                      key={paso.num}
                      type="button"
                      onClick={() => setPasoGuia(idx)}
                      className={`panel flex flex-col justify-between p-6 text-left transition ${
                        active ? 'border-cyanx ring-2 ring-cyanx/20 shadow-elevated' : 'hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <span className={`inline-flex rounded-xl px-3 py-1 font-mono text-sm font-bold ${
                          active ? 'bg-gradient-to-r from-cyanx to-indigo-600 text-white' : 'bg-ink text-cyanx-light'
                        }`}>
                          Paso {paso.num}
                        </span>
                        <h3 className="mt-4 font-display text-lg font-bold text-ink">{paso.titulo}</h3>
                        <p className="mt-2 text-sm leading-6 text-slate-500">{paso.texto}</p>
                      </div>
                      <div className={`mt-5 h-1 rounded-full bg-gradient-to-r from-cyanx to-iris transition-all ${active ? 'w-full' : 'w-12'}`} />
                    </button>
                  );
                })}
              </div>

              <div className="panel border-l-4 border-l-cyanx bg-white p-5">
                <p className="kicker">Simulador rápido · Paso 0{pasoGuia + 1}</p>
                <p className="mt-1.5 text-sm font-semibold text-ink">
                  {pasoGuia === 0 && 'Ejemplo: Digitas 45678912 y nuestro sistema consulta RENIEC en segundos para rellenar tus nombres automáticamente.'}
                  {pasoGuia === 1 && 'Ejemplo: Escribe 3 letras de tu colegio (como "SANTA" o "JORGE") para elegirlo del padrón MINEDU y agrega tu celular +51.'}
                  {pasoGuia === 2 && 'Ejemplo: Seleccionas tu carrera favorita en las tarjetas visuales y recibes al instante la notificación "¡Felicidades, estás matriculado!".'}
                </p>
              </div>
            </div>

            <div className="panel flex flex-col justify-between bg-ink p-6 text-white sm:p-7">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyanx-light">Requisitos previos</p>
                <h3 className="mt-2 font-display text-xl font-bold">Ten a la mano</h3>
                <ul className="mt-4 space-y-3">
                  {REQUISITOS.map((req) => (
                    <li key={req} className="flex items-start gap-2.5 text-sm text-slate-300">
                      <BadgeCheck size={18} className="mt-0.5 shrink-0 text-cyanx-light" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link to="/inscripcion" className="btn-cyan mt-7 w-full !py-3">
                Ir al formulario de matrícula <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </Seccion>

        <section id="preguntas" className="bg-white px-4 py-16 sm:px-6 lg:py-20">
          <div className="mx-auto max-w-3xl">
            <div className="mb-10 text-center">
              <p className="kicker">Dudas frecuentes</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">Preguntas sobre el proceso</h2>
            </div>

            <div className="space-y-3">
              {preguntas.map((item, i) => {
                const expandida = abierta === i;
                return (
                  <div key={item.p} className="overflow-hidden rounded-2xl border border-line bg-surface/60 transition hover:border-slate-300">
                    <button
                      type="button"
                      onClick={() => setAbierta(expandida ? -1 : i)}
                      aria-expanded={expandida}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                    >
                      <span className="font-display font-bold text-ink">{item.p}</span>
                      <ChevronDown size={18} className={`shrink-0 text-cyanx-dark transition-transform ${expandida ? 'rotate-180' : ''}`} />
                    </button>
                    {expandida ? <p className="border-t border-line/60 bg-white px-5 py-4 text-sm leading-6 text-slate-600">{item.r}</p> : null}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-ink text-white shadow-elevated">
            <img
              src="/images/enrollment-banner.jpg"
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-35"
              aria-hidden="true"
            />
            <div className="relative flex flex-col items-center justify-between gap-6 bg-gradient-to-r from-ink via-ink/90 to-ink/60 px-6 py-12 text-center sm:px-12 lg:flex-row lg:text-left">
              <div className="max-w-xl">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyanx-light">Convocatoria vigente</p>
                <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">¿Listo para dar el primer paso?</h2>
                <p className="mt-2.5 text-sm leading-6 text-slate-300 sm:text-base">
                  Completa tu ficha de ingreso en pocos minutos y recibe la confirmación inmediata de tu matrícula.
                </p>
              </div>
              <Link to="/inscripcion" className="btn-cyan shrink-0 !px-7 !py-3.5 text-base">
                Registrar mi matrícula <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-ink px-4 py-12 text-slate-300 sm:px-6">
        <div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-3">
          <div>
            <p className="font-display text-sm font-bold uppercase text-white">IESTP Andrés Avelino Cáceres Dorregaray</p>
            <p className="mt-1 text-xs text-cyanx-light">Centro de Nivelación Académica · Plataforma Digital</p>
          </div>
          <div className="space-y-2 text-sm">
            {DIRECCION ? (
              <p className="flex items-start gap-2"><MapPin size={16} className="mt-0.5 shrink-0 text-cyanx-light" /> {DIRECCION}</p>
            ) : null}
            {WHATSAPP ? (
              <a
                href={`https://wa.me/${WHATSAPP}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-semibold text-emerald-400 hover:underline"
              >
                <WhatsAppIcon size={16} /> Atención por WhatsApp
              </a>
            ) : null}
          </div>
          <div className="flex flex-col gap-2 text-sm sm:items-end">
            <Link to="/inscripcion" className="font-semibold text-cyanx-light hover:underline">Ficha de matrícula</Link>
            <Link to="/verificar" className="inline-flex items-center gap-1.5 text-slate-300 hover:text-cyanx-light">
              <QrCode size={14} /> Verificar certificado QR
            </Link>
            <Link to="/login" className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white">
              <Lock size={14} /> Portal administrativo
            </Link>
          </div>
        </div>
        <p className="mx-auto mt-8 max-w-7xl border-t border-white/10 pt-6 text-xs text-slate-500">
          © {ANIO} IESTP Andrés Avelino Cáceres Dorregaray · Centro de Nivelación Académica.
        </p>
      </footer>

      <AnimatePresence>
        {seleccionado ? <ModalPrograma programa={seleccionado} onCerrar={cerrarModal} /> : null}
      </AnimatePresence>

      <AsistenteIA
        mode="public"
        programas={programas || []}
        convocatoria={convocatoria}
        externalOpenSignal={iaTrigger}
      />
    </div>
  );
}

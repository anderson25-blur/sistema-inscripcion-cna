import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight, ArrowUpRight, BadgeCheck, BookOpen, Building2, CalendarDays, ChevronDown,
  CircleCheck, ClipboardList, GraduationCap, Laptop, LibraryBig, LockKeyhole, MapPin,
  MessageCircle, Play, School, ShieldCheck, Users, X,
} from 'lucide-react';
import { listarProgramas, obtenerConvocatoria } from '../../services/publicInscripcionService';
import { WhatsAppIcon } from '../../components/common/Icons';
import { urlVideoPara } from '../../config/videosProgramas';

const WHATSAPP = (import.meta.env.VITE_WHATSAPP_NUMERO || '').replace(/\D/g, '');
const DIRECCION = import.meta.env.VITE_DIRECCION_INSTITUTO || '';
const ANIO = new Date().getFullYear();

const ICONOS_PROGRAMA = [
  { clave: 'computaci', icono: Laptop },
  { clave: 'administra', icono: Building2 },
  { clave: 'enfermer', icono: ShieldCheck },
  { clave: 'contabil', icono: ClipboardList },
  { clave: 'mec', icono: LibraryBig },
];

const PILARES = [
  {
    icono: BookOpen,
    titulo: 'Aprendizaje con propósito',
    texto: 'Una etapa de preparación académica para fortalecer conocimientos y avanzar con mejores herramientas.',
  },
  {
    icono: Users,
    titulo: 'Acompañamiento institucional',
    texto: 'La información de cada convocatoria y programa se presenta desde un único canal de inscripción.',
  },
  {
    icono: ShieldCheck,
    titulo: 'Registro responsable',
    texto: 'Los datos se validan y se utilizan para administrar el proceso de inscripción del CNA.',
  },
];

const PASOS = [
  { titulo: 'Revisa la convocatoria', texto: 'Consulta las fechas y los programas habilitados por la institución.' },
  { titulo: 'Prepara tus datos', texto: 'Ten a la mano tu DNI, un celular activo y el nombre de tu colegio de procedencia.' },
  { titulo: 'Completa la ficha', texto: 'Registra tu información y selecciona el programa que deseas seguir.' },
  { titulo: 'Guarda tu código', texto: 'Al finalizar, recibirás un código que identifica tu registro para futuras consultas.' },
];

const REQUISITOS = [
  'Documento Nacional de Identidad (DNI).',
  'Número de celular activo de nueve dígitos.',
  'Institución educativa de procedencia.',
  'Programa disponible en la convocatoria vigente.',
];

function iconoPrograma(nombre) {
  const normalizado = (nombre || '').toLowerCase();
  const coincidencia = ICONOS_PROGRAMA.find((item) => normalizado.includes(item.clave));
  return coincidencia ? coincidencia.icono : GraduationCap;
}

function formatearFecha(fecha) {
  if (!fecha) return '';
  return new Date(fecha + 'T00:00:00').toLocaleDateString('es-PE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function EncabezadoSeccion({ etiqueta, titulo, texto }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.45 }}
      className="mx-auto mb-11 max-w-2xl text-center"
    >
      <span className="eyebrow">{etiqueta}</span>
      <h2 className="mt-3 text-3xl font-extrabold leading-tight text-navy sm:text-4xl">{titulo}</h2>
      {texto ? <p className="mt-4 text-base leading-7 text-slate-500">{texto}</p> : null}
    </motion.div>
  );
}

function ModalPrograma({ programa, onCerrar }) {
  const Icono = iconoPrograma(programa.nombre);
  const video = urlVideoPara(programa.nombre);

  useEffect(() => {
    const cerrarConEscape = (event) => {
      if (event.key === 'Escape') onCerrar();
    };
    document.addEventListener('keydown', cerrarConEscape);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', cerrarConEscape);
      document.body.style.overflow = '';
    };
  }, [onCerrar]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={'Información de ' + programa.nombre}
      onClick={onCerrar}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-deep/75 p-4 backdrop-blur-sm"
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
          className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-white text-navy shadow-md ring-1 ring-line transition hover:bg-mist"
        >
          <X size={18} />
        </button>

        {video ? (
          <div className="aspect-video w-full bg-navy">
            <iframe
              className="h-full w-full"
              src={video}
              title={'Presentación del programa ' + programa.nombre}
              allow="accelerometer; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-navy to-navy-royal text-white">
            <Play size={38} className="text-gold-soft" />
            <p className="text-sm font-bold">Presentación del programa próximamente</p>
          </div>
        )}

        <div className="p-6 sm:p-8">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#F5E5DC] text-navy-royal">
            <Icono size={25} />
          </span>
          <h3 className="mt-5 text-2xl font-extrabold text-navy">{programa.nombre}</h3>
          <p className="mt-3 text-sm leading-7 text-slate-600">{programa.descripcion}</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link to={'/inscripcion?programa=' + programa.id} className="btn-primary flex-1 !py-3">
              Iniciar inscripción <ArrowRight size={17} />
            </Link>
            <button type="button" onClick={onCerrar} className="btn-ghost flex-1 !py-3">
              Volver a programas
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function LandingPage() {
  const [programas, setProgramas] = useState(null);
  const [errorProgramas, setErrorProgramas] = useState(false);
  const [convocatoria, setConvocatoria] = useState(null);
  const [preguntaAbierta, setPreguntaAbierta] = useState(0);
  const [programaSeleccionado, setProgramaSeleccionado] = useState(null);

  const cerrarPrograma = useCallback(() => setProgramaSeleccionado(null), []);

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
      pregunta: '¿Qué es el Centro de Nivelación Académica?',
      respuesta: 'Es el espacio institucional orientado a la preparación académica de los postulantes. Aquí puedes consultar los programas disponibles y realizar tu inscripción.',
    },
    {
      pregunta: '¿La inscripción tiene algún costo?',
      respuesta: 'El proceso de inscripción del CNA es gratuito. Revisa siempre las condiciones publicadas para la convocatoria vigente.',
    },
    {
      pregunta: '¿Qué sucede después de enviar mi ficha?',
      respuesta: 'El sistema registra tu solicitud y genera un código de inscripción. El personal autorizado podrá revisar y gestionar la información desde el panel institucional.',
    },
    {
      pregunta: '¿Recibo un certificado al momento de inscribirme?',
      respuesta: 'No. El código confirma únicamente que tu inscripción fue registrada. El certificado académico solo podrá emitirse cuando hayas culminado el programa y la institución haya validado esa culminación.',
    },
    {
      pregunta: '¿Cómo se consultan las fechas de inscripción?',
      respuesta: convocatoria
        ? 'La convocatoria vigente es ' + convocatoria.nombre + ', del ' + formatearFecha(convocatoria.fechaInicio) + ' al ' + formatearFecha(convocatoria.fechaFin) + '.'
        : 'Las fechas se publicarán cuando la institución habilite una convocatoria. También puedes solicitar información a secretaría.',
    },
    {
      pregunta: '¿Qué hago si mis datos no aparecen al ingresar el DNI?',
      respuesta: 'Verifica el número ingresado y vuelve a intentarlo. Si la consulta de identidad no está disponible, sigue las indicaciones del formulario o comunícate con secretaría.',
    },
  ];

  return (
    <div className="min-h-screen bg-mist text-slate-700">
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
          <a href="#inicio" className="flex min-w-0 items-center gap-3">
            <img
              src="/images/logo-institucion.png"
              alt="Logotipo institucional"
              className="h-12 w-auto shrink-0 sm:h-14"
            />
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-xs font-extrabold uppercase tracking-wide text-navy sm:text-sm">
                IESTP Andrés Avelino Cáceres Dorregaray
              </span>
              <span className="mt-1 block truncate text-[11px] font-bold uppercase tracking-[0.14em] text-navy-royal">
                Centro de Nivelación Académica
              </span>
            </span>
          </a>

          <nav className="ml-auto hidden items-center gap-6 text-sm font-bold text-slate-600 lg:flex">
            <a href="#institucion" className="transition hover:text-navy-royal">Institución</a>
            <a href="#programas" className="transition hover:text-navy-royal">Programas</a>
            <a href="#proceso" className="transition hover:text-navy-royal">Proceso</a>
            <a href="#preguntas" className="transition hover:text-navy-royal">Ayuda</a>
          </nav>

          <Link to="/inscripcion" className="btn-primary ml-auto !px-4 !py-2.5 lg:ml-0">
            <span className="hidden sm:inline">Iniciar inscripción</span>
            <span className="sm:hidden">Inscribirme</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </header>

      <main>
        <section id="inicio" className="relative isolate overflow-hidden bg-navy text-white">
          <img
            src="/images/hero-campus.svg"
            alt="Ilustración del campus de una institución educativa"
            className="absolute inset-0 -z-20 h-full w-full object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#21191E]/95 via-[#30252B]/84 to-[#49363E]/52" />
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_78%_12%,rgba(226,138,104,0.22),transparent_34%)]" />

          <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-28">
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="max-w-2xl"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#F2C0A7] backdrop-blur">
                <School size={15} />
                Portal institucional · CNA
              </span>
              <h1 className="mt-6 text-4xl font-extrabold leading-[1.12] sm:text-5xl lg:text-6xl">
                Formación con propósito. <span className="text-[#E9A17F]">Oportunidades que comienzan aquí.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-8 text-white/80 sm:text-lg">
                Conoce nuestra oferta formativa y registra tu participación en el Centro de Nivelación Académica a través de un proceso institucional sencillo y ordenado.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="#programas" className="btn-gold !px-6 !py-3.5">
                  Explorar programas <ArrowRight size={17} />
                </a>
                <Link to="/inscripcion" className="btn !border !border-white/35 !bg-white/10 !px-6 !py-3.5 !text-white hover:!bg-white/20">
                  Completar mi ficha
                </Link>
              </div>
              {convocatoria ? (
                <div className="mt-8 inline-flex max-w-full items-start gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
                  <CalendarDays size={19} className="mt-0.5 shrink-0 text-[#E9A17F]" />
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-white/65">Convocatoria vigente</p>
                    <p className="mt-1 text-sm font-bold">{convocatoria.nombre}</p>
                    <p className="mt-0.5 text-xs text-white/70">
                      {formatearFecha(convocatoria.fechaInicio)} al {formatearFecha(convocatoria.fechaFin)}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="mt-7 text-sm text-white/70">Consulta la disponibilidad de inscripción en la convocatoria institucional.</p>
              )}
            </motion.div>

            <motion.aside
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, delay: 0.12 }}
              className="rounded-[28px] border border-white/20 bg-[#FBF8F2] p-6 text-navy shadow-lift backdrop-blur sm:p-8"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-navy-royal">Información para postulantes</span>
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#F5E5DC] text-navy-royal">
                  <GraduationCap size={23} />
                </span>
              </div>
              <h2 className="mt-5 text-2xl font-extrabold leading-tight">Tu proceso comienza con una ficha completa.</h2>
              <p className="mt-3 text-sm leading-7 text-slate-500">
                Revisa tus datos antes de enviar el formulario. El sistema asignará un código para identificar tu inscripción.
              </p>
              <div className="mt-6 space-y-3">
                {[
                  'Validación de identidad',
                  'Selección del programa',
                  'Registro de colegio de procedencia',
                  'Código de seguimiento de inscripción',
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3 rounded-xl bg-mist px-3 py-3">
                    <CircleCheck size={18} className="shrink-0 text-navy-royal" />
                    <span className="text-sm font-bold text-slate-700">{item}</span>
                  </div>
                ))}
              </div>
              <Link to="/inscripcion" className="btn-primary mt-7 w-full !py-3.5">
                Ir al formulario <ArrowUpRight size={17} />
              </Link>
              <p className="mt-4 text-center text-[11px] leading-5 text-slate-400">
                El registro no constituye un certificado ni acredita la culminación del programa.
              </p>
            </motion.aside>
          </div>
        </section>

        <section id="institucion" className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:py-20">
          <div>
            <span className="eyebrow">Nuestra institución</span>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight text-navy sm:text-4xl">
              Un entorno educativo que acompaña tu siguiente paso.
            </h2>
            <p className="mt-5 text-base leading-8 text-slate-600">
              El Centro de Nivelación Académica forma parte de la propuesta institucional del IESTP “Andrés Avelino Cáceres Dorregaray”. Este portal organiza la información de los programas y facilita el registro de los postulantes.
            </p>
            <a href="#proceso" className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-navy-royal hover:underline">
              Conoce cómo participar <ArrowRight size={16} />
            </a>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {PILARES.map((pilar, index) => (
              <motion.article
                key={pilar.titulo}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.06 }}
                className="rounded-2xl border border-line bg-white p-5 shadow-card"
              >
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#F5E5DC] text-navy-royal">
                  <pilar.icono size={22} />
                </span>
                <h3 className="mt-4 text-base font-extrabold leading-snug text-navy">{pilar.titulo}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">{pilar.texto}</p>
              </motion.article>
            ))}
          </div>
        </section>

        <section id="programas" className="bg-white px-4 py-16 sm:px-6 lg:py-20">
          <div className="mx-auto max-w-7xl">
            <EncabezadoSeccion
              etiqueta="Oferta formativa"
              titulo="Programas disponibles"
              texto="Conoce las alternativas habilitadas para la convocatoria y revisa su información antes de completar tu inscripción."
            />

            {programas === null ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((item) => <div key={item} className="skeleton h-56 rounded-2xl" />)}
              </div>
            ) : errorProgramas ? (
              <p className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-center text-sm text-red-700">
                No fue posible cargar la oferta formativa. Actualiza la página para volver a intentarlo.
              </p>
            ) : programas.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line bg-mist px-5 py-12 text-center">
                <BookOpen size={30} className="mx-auto text-slate-400" />
                <p className="mt-3 font-bold text-navy">No hay programas publicados</p>
                <p className="mt-1 text-sm text-slate-500">La oferta aparecerá cuando la institución habilite los programas.</p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {programas.map((programa, index) => {
                  const Icono = iconoPrograma(programa.nombre);
                  return (
                    <motion.article
                      key={programa.id}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.05 }}
                      className="group flex flex-col rounded-2xl border border-line bg-white p-6 shadow-card transition duration-200 hover:-translate-y-1 hover:border-gold/35 hover:shadow-lift"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#F5E5DC] text-navy-royal transition group-hover:bg-navy group-hover:text-white">
                          <Icono size={25} />
                        </span>
                        <span className="rounded-full bg-[#F3E9D8] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#88523E]">
                          Oferta CNA
                        </span>
                      </div>
                      <h3 className="mt-5 text-lg font-extrabold leading-snug text-navy">{programa.nombre}</h3>
                      <p className="mt-3 flex-1 text-sm leading-7 text-slate-500">{programa.descripcion}</p>
                      <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-5">
                        <button type="button" onClick={() => setProgramaSeleccionado(programa)} className="btn-ghost flex-1 !px-3">
                          <Play size={15} /> Presentación
                        </button>
                        <Link to={'/inscripcion?programa=' + programa.id} className="btn-primary flex-1 !px-3">
                          Inscribirme <ArrowRight size={15} />
                        </Link>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section id="proceso" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
          <EncabezadoSeccion
            etiqueta="Proceso de inscripción"
            titulo="Cuatro pasos para completar tu registro"
            texto="Ten tus datos preparados y revisa la información antes de enviar la ficha."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PASOS.map((paso, index) => (
              <article key={paso.titulo} className="relative rounded-2xl border border-line bg-white p-6 shadow-card">
                <span className="font-mono text-sm font-semibold text-navy-royal">0{index + 1}</span>
                <h3 className="mt-4 text-base font-extrabold text-navy">{paso.titulo}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">{paso.texto}</p>
              </article>
            ))}
          </div>

          <div className="mt-7 grid gap-5 rounded-3xl bg-[#F5E5DC] p-6 sm:grid-cols-[1fr_1.2fr] sm:p-8">
            <div>
              <span className="eyebrow">Antes de comenzar</span>
              <h3 className="mt-2 text-xl font-extrabold text-navy">Prepara estos datos</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">La ficha te solicitará información personal y académica para registrar tu participación.</p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {REQUISITOS.map((requisito) => (
                <li key={requisito} className="flex items-start gap-2 rounded-xl bg-white/80 px-4 py-3 text-sm font-semibold text-slate-700">
                  <BadgeCheck size={17} className="mt-0.5 shrink-0 text-navy-royal" />
                  {requisito}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="preguntas" className="bg-white px-4 py-16 sm:px-6 lg:py-20">
          <div className="mx-auto max-w-4xl">
            <EncabezadoSeccion
              etiqueta="Centro de ayuda"
              titulo="Preguntas frecuentes"
              texto="Información útil para realizar tu inscripción y conocer qué sucede después del registro."
            />
            <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
              {preguntas.map((item, index) => {
                const activa = preguntaAbierta === index;
                return (
                  <div key={item.pregunta} className="border-b border-line last:border-b-0">
                    <button
                      type="button"
                      onClick={() => setPreguntaAbierta(activa ? -1 : index)}
                      aria-expanded={activa}
                      className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition hover:bg-mist sm:px-6"
                    >
                      <span className="text-sm font-extrabold text-navy sm:text-base">{item.pregunta}</span>
                      <ChevronDown size={19} className={'shrink-0 text-navy-royal transition-transform ' + (activa ? 'rotate-180' : '')} />
                    </button>
                    {activa ? <p className="px-5 pb-5 pr-12 text-sm leading-7 text-slate-600 sm:px-6">{item.respuesta}</p> : null}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="px-4 py-16 sm:px-6">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[30px] bg-navy px-6 py-12 text-center text-white shadow-lift sm:px-12 sm:py-16">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_10%,rgba(217,173,101,0.22),transparent_38%)]" />
            <div className="relative mx-auto max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#E9A17F]">
                <GraduationCap size={14} /> Centro de Nivelación Académica
              </span>
              <h2 className="mt-5 text-3xl font-extrabold leading-tight sm:text-4xl">Da el siguiente paso en tu formación.</h2>
              <p className="mt-4 text-sm leading-7 text-white/75 sm:text-base">
                Consulta los programas disponibles y completa tu ficha desde cualquier dispositivo.
              </p>
              <Link to="/inscripcion" className="btn-gold mt-7 !px-7 !py-3.5">
                Iniciar inscripción <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-white px-4 py-10 sm:px-6">
        <div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-[1.3fr_1fr_0.8fr]">
          <div>
            <div className="flex items-center gap-3">
              <img src="/images/logo-institucion.png" alt="Logotipo institucional" className="h-12 w-auto" />
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wide text-navy">IESTP Andrés Avelino Cáceres Dorregaray</p>
                <p className="mt-1 text-xs font-semibold text-navy-royal">Centro de Nivelación Académica</p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-xs leading-6 text-slate-500">
              Portal de información y registro de postulantes del Centro de Nivelación Académica.
            </p>
          </div>
          <div className="space-y-3 text-sm text-slate-600">
            <p className="text-xs font-extrabold uppercase tracking-wider text-navy">Contacto institucional</p>
            {DIRECCION ? <p className="flex items-start gap-2"><MapPin size={16} className="mt-0.5 shrink-0 text-navy-royal" />{DIRECCION}</p> : null}
            {WHATSAPP ? (
              <a href={'https://wa.me/' + WHATSAPP} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-bold text-emerald-700 hover:underline">
                <WhatsAppIcon size={16} /> Canal de WhatsApp
              </a>
            ) : null}
            {!DIRECCION && !WHATSAPP ? <p>Solicita información a través de secretaría.</p> : null}
          </div>
          <div className="flex flex-col gap-3 text-sm sm:items-start">
            <p className="text-xs font-extrabold uppercase tracking-wider text-navy">Accesos</p>
            <Link to="/inscripcion" className="font-bold text-navy hover:text-navy-royal">Formulario de inscripción</Link>
            <Link to="/login" className="inline-flex items-center gap-2 text-slate-500 hover:text-navy"><LockKeyhole size={15} /> Personal autorizado</Link>
          </div>
        </div>
        <p className="mx-auto mt-8 max-w-7xl border-t border-line pt-6 text-xs text-slate-400">
          © {ANIO} IESTP “Andrés Avelino Cáceres Dorregaray”. Todos los derechos reservados.
        </p>
      </footer>

      <AnimatePresence>
        {programaSeleccionado ? <ModalPrograma programa={programaSeleccionado} onCerrar={cerrarPrograma} /> : null}
      </AnimatePresence>
    </div>
  );
}

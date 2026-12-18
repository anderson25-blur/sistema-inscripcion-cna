import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Calculator,
  CalendarRange,
  Check,
  CheckCircle2,
  Cpu,
  GraduationCap,
  HeartPulse,
  IdCard,
  Loader2,
  Lock,
  PartyPopper,
  RotateCcw,
  School,
  ShieldCheck,
  Sparkles,
  UserRound,
  Wrench,
} from 'lucide-react';
import { toast } from 'sonner';
import AsistenteIA from '../../components/common/AsistenteIA';
import ColegioAutocomplete from '../../components/common/ColegioAutocomplete';
import { VerifiedSeal, WhatsAppIcon } from '../../components/common/Icons';
import CanalesAtencion from '../../components/public/CanalesAtencion';
import { errorMessage } from '../../services/apiClient';
import * as publicApi from '../../services/publicInscripcionService';
import { mensajeCelular } from '../../utils/celular';
import { cn } from '../../utils/cn';
import { fechaCorta } from '../../utils/format';

const INICIAL = { dni: '', nombres: '', apellidos: '', colegio: '', celular: '', programaId: '' };

const ETAPAS = [
  { id: 1, titulo: 'Identidad', detalle: 'Validación con DNI y RENIEC' },
  { id: 2, titulo: 'Colegio y contacto', detalle: 'Procedencia y celular WhatsApp' },
  { id: 3, titulo: 'Carrera y confirmación', detalle: 'Elige tu especialidad y envía' },
];

const ICONOS_CARRERA = [
  { clave: 'computaci', icon: Cpu },
  { clave: 'administra', icon: Briefcase },
  { clave: 'enfermer', icon: HeartPulse },
  { clave: 'contabil', icon: Calculator },
  { clave: 'mec', icon: Wrench },
];

function iconoCarrera(nombre) {
  const n = (nombre || '').toLowerCase();
  return ICONOS_CARRERA.find((item) => n.includes(item.clave))?.icon ?? GraduationCap;
}

function celebrarMatricula() {
  const colors = ['#06B6D4', '#8B5CF6', '#4F46E5', '#10B981', '#22D3EE'];
  confetti({ particleCount: 110, spread: 75, origin: { y: 0.6 }, colors });
  setTimeout(() => confetti({ particleCount: 55, angle: 60, spread: 55, origin: { x: 0 }, colors }), 200);
  setTimeout(() => confetti({ particleCount: 55, angle: 120, spread: 55, origin: { x: 1 }, colors }), 350);
}

export default function InscripcionPublicaPage() {
  const [form, setForm] = useState(INICIAL);
  const [etapa, setEtapa] = useState(1);
  const [programas, setProgramas] = useState([]);
  const [convocatoria, setConvocatoria] = useState(null);
  const [convocatoriaLista, setConvocatoriaLista] = useState(false);
  const [consulta, setConsulta] = useState('idle');
  const [verificado, setVerificado] = useState(false);
  const [mensajeIdentidad, setMensajeIdentidad] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [matriculaConfirmada, setMatriculaConfirmada] = useState(null);
  const [iaTrigger, setIaTrigger] = useState(0);
  const dniRef = useRef(null);

  useEffect(() => {
    publicApi.listarProgramas()
      .then((lista) => {
        setProgramas(lista);
        const elegido = new URLSearchParams(window.location.search).get('programa');
        if (elegido && lista.some((p) => String(p.id) === elegido)) {
          setForm((prev) => ({ ...prev, programaId: elegido }));
        }
      })
      .catch((error) => toast.error(errorMessage(error, 'No se pudieron cargar las carreras disponibles.')));

    publicApi.obtenerConvocatoria()
      .then(setConvocatoria)
      .catch(() => setConvocatoria(null))
      .finally(() => setConvocatoriaLista(true));
  }, []);

  useEffect(() => {
    if (!/^\d{8}$/.test(form.dni)) {
      setForm((prev) => ({ ...prev, nombres: '', apellidos: '' }));
      setVerificado(false);
      setConsulta('idle');
      setMensajeIdentidad('');
      return undefined;
    }

    setForm((prev) => ({ ...prev, nombres: '', apellidos: '' }));
    let activo = true;
    setConsulta('loading');

    publicApi.consultarDni(form.dni)
      .then((data) => {
        if (!activo) return;
        setForm((prev) => ({ ...prev, nombres: data.nombres, apellidos: data.apellidos }));
        setVerificado(Boolean(data.verificado));
        setConsulta('ok');
        setMensajeIdentidad(data.mensaje);
      })
      .catch((error) => {
        if (!activo) return;
        setForm((prev) => ({ ...prev, nombres: '', apellidos: '' }));
        setConsulta('error');
        setMensajeIdentidad(errorMessage(error, 'No se pudo consultar RENIEC.'));
      });

    return () => {
      activo = false;
    };
  }, [form.dni]);

  const programaSeleccionado = useMemo(
    () => programas.find((p) => String(p.id) === String(form.programaId)) || null,
    [programas, form.programaId],
  );

  const paso1Valido = /^\d{8}$/.test(form.dni) && form.nombres.trim().length >= 2 && form.apellidos.trim().length >= 2 && consulta !== 'loading';
  const paso2Valido = form.colegio.trim().length >= 3 && !mensajeCelular(form.celular);
  const sinConvocatoria = convocatoriaLista && !convocatoria;
  const bloqueado = consulta === 'ok';

  function setCampo(campo, valor) {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  }

  function irPaso(siguiente) {
    if (siguiente === 2 && !paso1Valido) {
      toast.error('Ingresa un DNI válido de 8 dígitos y verifica tus nombres y apellidos.');
      return;
    }
    if (siguiente === 3 && (!paso1Valido || !paso2Valido)) {
      toast.error(mensajeCelular(form.celular) || 'Completa tu colegio de procedencia y celular de 9 dígitos.');
      return;
    }
    setEtapa(siguiente);
  }

  function reiniciarFormulario() {
    setMatriculaConfirmada(null);
    setForm(INICIAL);
    setConsulta('idle');
    setVerificado(false);
    setMensajeIdentidad('');
    setEtapa(1);
    setTimeout(() => dniRef.current?.focus(), 150);
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (!paso1Valido) {
      setEtapa(1);
      toast.error('Verifica primero tu DNI y tus datos personales.');
      return;
    }
    const errCelular = mensajeCelular(form.celular);
    if (errCelular || form.colegio.trim().length < 3) {
      setEtapa(2);
      toast.error(errCelular || 'Ingresa tu colegio de procedencia.');
      return;
    }
    if (!form.programaId) {
      toast.error('Selecciona la carrera técnica en la que deseas matricularte.');
      return;
    }

    setEnviando(true);
    try {
      const respuesta = await publicApi.registrar({ ...form, programaId: Number(form.programaId) });
      setMatriculaConfirmada(respuesta);
      celebrarMatricula();
      toast.success('¡Felicidades! Estás inscrito y matriculado en el CNA.');
    } catch (error) {
      toast.error(errorMessage(error, 'No se pudo completar tu matrícula.'));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="tech-grid-bg min-h-screen">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-ink/95 text-white backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white p-1 ring-1 ring-cyanx/40">
              <img src="/images/logo-institucion.png" alt="Logo IESTP AACD" className="h-full w-full object-contain" />
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate font-display text-xs font-bold uppercase tracking-wide sm:text-sm">
                IESTP Andrés Avelino Cáceres Dorregaray
              </p>
              <p className="truncate text-[11px] font-semibold uppercase tracking-[0.2em] text-cyanx-light">
                Matrícula Digital CNA
              </p>
            </div>
          </Link>

          {convocatoria ? (
            <span className="ml-auto hidden items-center gap-2 rounded-full border border-cyanx/35 bg-cyanx/10 px-3 py-1 text-xs font-semibold text-cyanx-light lg:inline-flex">
              <span className="h-2 w-2 rounded-full bg-cyanx-light" />
              {convocatoria.nombre}
            </span>
          ) : null}

          <div className="ml-auto flex items-center gap-2 lg:ml-3">
            <Link to="/" className="btn border border-white/15 bg-white/5 !py-2 text-xs text-slate-200 hover:bg-white/10 sm:text-sm">
              <ArrowLeft size={14} /> <span className="hidden sm:inline">Inicio</span>
            </Link>
            <Link to="/login" className="btn-cyan !py-2 text-xs sm:text-sm">
              <Lock size={14} /> <span className="hidden sm:inline">Panel Admin</span><span className="sm:hidden">Admin</span>
            </Link>
          </div>
        </div>
      </header>

      <section className="hero-mesh border-b border-white/10 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 py-7 sm:flex-row sm:items-center sm:px-6">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-cyanx-light">
              <Sparkles size={13} /> Portal del postulante
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
              Registro e Inscripción al CNA
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Completa los tres pasos para quedar matriculado. Al enviar recibirás tu notificación de confirmación.
            </p>
          </div>
          {convocatoria ? (
            <div className="inline-flex items-center gap-3 self-start rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-xs backdrop-blur-md sm:self-auto">
              <CalendarRange size={18} className="shrink-0 text-cyanx-light" />
              <div>
                <p className="font-semibold text-white">{convocatoria.nombre}</p>
                <p className="text-slate-300 num">
                  Del {fechaCorta(convocatoria.fechaInicio)} al {fechaCorta(convocatoria.fechaFin)}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
        <AnimatePresence mode="wait">
          {matriculaConfirmada ? (
            <motion.section
              key="exito"
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mx-auto max-w-2xl"
            >
              <div className="panel overflow-hidden text-center shadow-elevated">
                <div className="h-2 w-full bg-gradient-to-r from-emerald-400 via-cyanx to-iris" />
                <div className="hero-mesh px-6 py-10 text-white sm:px-10">
                  <motion.div
                    initial={{ scale: 0.5, rotate: -10 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                    className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-emerald-400 to-cyanx text-ink shadow-cyanGlow"
                  >
                    <PartyPopper size={38} />
                  </motion.div>

                  <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300 ring-1 ring-emerald-400/40">
                    <CheckCircle2 size={14} /> Matrícula confirmada
                  </span>

                  <h2 className="mt-4 font-display text-3xl font-bold sm:text-4xl">
                    ¡Felicidades, estás inscrito y matriculado!
                  </h2>
                  <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-300 sm:text-base">
                    Bienvenido(a) <strong className="text-white">{matriculaConfirmada.nombres} {matriculaConfirmada.apellidos}</strong>.
                    Tu registro en la carrera de <strong className="text-cyanx-light">{matriculaConfirmada.programa}</strong> ha sido
                    confirmado exitosamente para la convocatoria <strong className="text-white">{matriculaConfirmada.convocatoria}</strong>.
                  </p>
                </div>

                <div className="space-y-5 bg-white px-6 py-7 sm:px-10">
                  <div className="flex items-start gap-3 rounded-2xl border border-cyanx/25 bg-cyanx-pale/60 px-5 py-4 text-left text-sm text-ink">
                    <BadgeCheck size={20} className="mt-0.5 shrink-0 text-cyanx-dark" />
                    <div>
                      <p className="font-bold">Notificación de registro completado</p>
                      <p className="mt-0.5 text-xs leading-5 text-slate-600">
                        Tus datos ya figuran en el sistema del Centro de Nivelación Académica. El equipo académico se pondrá en contacto contigo al número{' '}
                        <span className="font-mono font-semibold text-ink">+51 {matriculaConfirmada.celular}</span> con las indicaciones de inicio.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
                    <button type="button" onClick={reiniciarFormulario} className="btn-outline !py-3">
                      <RotateCcw size={16} /> Registrar otra inscripción
                    </button>
                    <Link to="/" className="btn-cyan !py-3">
                      Volver al portal principal <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              </div>
            </motion.section>
          ) : (
            <motion.div
              key="wizard"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr]"
            >
              <form onSubmit={onSubmit} className="panel overflow-hidden">
                <div className="border-b border-line bg-slate-50/80 px-5 py-4 sm:px-8">
                  <div className="grid grid-cols-3 gap-2 sm:gap-4">
                    {ETAPAS.map((item) => {
                      const activo = etapa === item.id;
                      const completo = (item.id === 1 && paso1Valido && etapa > 1) || (item.id === 2 && paso2Valido && etapa > 2);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            if (item.id < etapa) setEtapa(item.id);
                            else if (item.id > etapa) irPaso(item.id);
                          }}
                          className={cn(
                            'flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition',
                            activo && 'border-cyanx bg-white shadow-sm ring-2 ring-cyanx/15',
                            completo && !activo && 'border-emerald-200 bg-emerald-50/60',
                            !activo && !completo && 'border-transparent bg-transparent opacity-70 hover:opacity-100',
                          )}
                        >
                          <span
                            className={cn(
                              'grid h-7 w-7 shrink-0 place-items-center rounded-lg font-mono text-xs font-bold',
                              completo ? 'bg-emerald-500 text-white' : activo ? 'bg-ink text-cyanx-light' : 'bg-slate-200 text-slate-600',
                            )}
                          >
                            {completo ? <Check size={14} strokeWidth={3} /> : item.id}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-display text-xs font-bold text-ink sm:text-sm">{item.titulo}</p>
                            <p className="hidden truncate text-[11px] text-slate-500 md:block">{item.detalle}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-6 sm:p-8">
                  {sinConvocatoria ? (
                    <div className="mb-6 flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                      <AlertCircle size={18} className="shrink-0" />
                      <span>La matrícula no se encuentra habilitada en este momento. Consulta las fechas de convocatoria.</span>
                    </div>
                  ) : null}

                  <AnimatePresence mode="wait">
                    {etapa === 1 ? (
                      <motion.div
                        key="paso1"
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 12 }}
                        className="space-y-5"
                      >
                        <div>
                          <p className="kicker">Paso 01 · Verificación</p>
                          <h2 className="mt-1 font-display text-2xl font-bold text-ink">Ingresa tu documento de identidad</h2>
                          <p className="mt-1 text-sm text-slate-500">
                            Consultamos tus nombres automáticamente en RENIEC a partir de tus 8 dígitos.
                          </p>
                        </div>

                        <div>
                          <div className="mb-1.5 flex items-center justify-between">
                            <span className="tech-label !mb-0">Número de DNI</span>
                            <span className={cn('font-mono text-xs font-bold num', form.dni.length === 8 ? 'text-emerald-600' : 'text-slate-400')}>
                              {form.dni.length}/8 dígitos
                            </span>
                          </div>
                          <div className="relative">
                            <IdCard className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={22} />
                            <input
                              ref={dniRef}
                              className={cn(
                                'w-full rounded-2xl border-2 bg-white py-4 pl-14 pr-40 font-mono text-2xl font-bold tracking-[0.28em] text-ink outline-none transition placeholder:tracking-normal placeholder:text-slate-300 num',
                                consulta === 'ok' && 'border-emerald-400 bg-emerald-50/30',
                                consulta === 'error' && 'border-rose-300',
                                consulta !== 'ok' && consulta !== 'error' && 'border-slate-200 focus:border-cyanx focus:ring-4 focus:ring-cyanx/15',
                              )}
                              inputMode="numeric"
                              autoComplete="off"
                              maxLength={8}
                              placeholder="00000000"
                              aria-label="DNI"
                              value={form.dni}
                              onChange={(event) => setCampo('dni', event.target.value.replace(/\D/g, '').slice(0, 8))}
                              required
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2">
                              <AnimatePresence mode="wait">
                                {consulta === 'loading' ? (
                                  <motion.span
                                    key="loading"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-cyanx-light"
                                  >
                                    <Loader2 size={14} className="animate-spin" /> Consultando
                                  </motion.span>
                                ) : null}
                                {consulta === 'ok' && verificado ? (
                                  <motion.span
                                    key="ok"
                                    initial={{ opacity: 0, scale: 0.85 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm"
                                  >
                                    <VerifiedSeal size={15} /> RENIEC OK
                                  </motion.span>
                                ) : null}
                              </AnimatePresence>
                            </span>
                          </div>
                        </div>

                        {consulta === 'error' ? (
                          <div role="alert" className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                            <AlertCircle size={18} className="mt-0.5 shrink-0" />
                            <div>
                              <p className="font-bold">Validación manual habilitada</p>
                              <p className="text-xs leading-5 text-rose-700">{mensajeIdentidad} Puedes escribir tus nombres y apellidos manualmente.</p>
                            </div>
                          </div>
                        ) : null}

                        <div className="grid gap-4 sm:grid-cols-2">
                          <NameField
                            label="Nombres"
                            value={form.nombres}
                            loading={consulta === 'loading'}
                            locked={bloqueado}
                            onChange={(v) => setCampo('nombres', v)}
                          />
                          <NameField
                            label="Apellidos"
                            value={form.apellidos}
                            loading={consulta === 'loading'}
                            locked={bloqueado}
                            onChange={(v) => setCampo('apellidos', v)}
                          />
                        </div>

                        <div className="flex justify-end border-t border-line pt-5">
                          <button type="button" onClick={() => irPaso(2)} disabled={!paso1Valido} className="btn-cyan !px-6 !py-3">
                            Continuar al Paso 2 <ArrowRight size={17} />
                          </button>
                        </div>
                      </motion.div>
                    ) : null}

                    {etapa === 2 ? (
                      <motion.div
                        key="paso2"
                        initial={{ opacity: 0, x: 12 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -12 }}
                        className="space-y-5"
                      >
                        <div>
                          <p className="kicker">Paso 02 · Datos académicos y contacto</p>
                          <h2 className="mt-1 font-display text-2xl font-bold text-ink">Colegio y celular de contacto</h2>
                          <p className="mt-1 text-sm text-slate-500">
                            Indica tu institución educativa de procedencia y un número de WhatsApp activo.
                          </p>
                        </div>

                        <label className="block">
                          <span className="tech-label">Colegio de procedencia</span>
                          <ColegioAutocomplete value={form.colegio} onChange={(valor) => setCampo('colegio', valor)} />
                        </label>

                        <label className="block">
                          <span className="tech-label">Celular (WhatsApp)</span>
                          <div className="flex rounded-xl border border-slate-200 bg-white transition focus-within:border-cyanx focus-within:ring-4 focus-within:ring-cyanx/15 hover:border-slate-300">
                            <span className="flex items-center gap-1.5 border-r border-slate-200 bg-slate-50 px-3.5 font-mono text-sm font-semibold text-ink num rounded-l-xl">
                              <WhatsAppIcon size={17} className="text-emerald-500" /> +51
                            </span>
                            <input
                              className="w-full rounded-r-xl bg-transparent px-3.5 py-3 font-mono text-sm tracking-wider text-ink outline-none placeholder:font-sans placeholder:tracking-normal placeholder:text-slate-400 num"
                              inputMode="numeric"
                              maxLength={9}
                              placeholder="9 dígitos (inicia en 9)"
                              value={form.celular}
                              onChange={(e) => setCampo('celular', e.target.value.replace(/\D/g, '').slice(0, 9))}
                              aria-invalid={Boolean(form.celular.length === 9 && mensajeCelular(form.celular))}
                              required
                            />
                          </div>
                          {form.celular.length === 9 && mensajeCelular(form.celular) ? (
                            <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
                              {mensajeCelular(form.celular)}
                            </p>
                          ) : null}
                        </label>

                        <div className="flex flex-col-reverse justify-between gap-3 border-t border-line pt-5 sm:flex-row">
                          <button type="button" onClick={() => setEtapa(1)} className="btn-outline !py-3">
                            <ArrowLeft size={16} /> Volver al Paso 1
                          </button>
                          <button type="button" onClick={() => irPaso(3)} disabled={!paso2Valido} className="btn-cyan !px-6 !py-3">
                            Elegir carrera <ArrowRight size={17} />
                          </button>
                        </div>
                      </motion.div>
                    ) : null}

                    {etapa === 3 ? (
                      <motion.div
                        key="paso3"
                        initial={{ opacity: 0, x: 12 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -12 }}
                        className="space-y-5"
                      >
                        <div>
                          <p className="kicker">Paso 03 · Especialidad y envío</p>
                          <h2 className="mt-1 font-display text-2xl font-bold text-ink">Selecciona tu programa de estudio</h2>
                          <p className="mt-1 text-sm text-slate-500">
                            Haz clic en la carrera a la que deseas matricularte y confirma tu inscripción.
                          </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          {programas.map((p) => {
                            const Icon = iconoCarrera(p.nombre);
                            const selected = String(form.programaId) === String(p.id);
                            return (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => setCampo('programaId', String(p.id))}
                                className={cn(
                                  'flex items-start gap-3 rounded-2xl border p-4 text-left transition',
                                  selected
                                    ? 'border-cyanx bg-cyanx-pale/60 ring-2 ring-cyanx/25 shadow-sm'
                                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50',
                                )}
                              >
                                <span
                                  className={cn(
                                    'grid h-10 w-10 shrink-0 place-items-center rounded-xl transition',
                                    selected ? 'bg-ink text-cyanx-light' : 'bg-slate-100 text-slate-600',
                                  )}
                                >
                                  <Icon size={19} />
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="font-display text-sm font-bold text-ink">{p.nombre}</p>
                                  <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{p.descripcion}</p>
                                </div>
                                {selected ? <CheckCircle2 size={18} className="shrink-0 text-cyanx-dark" /> : null}
                              </button>
                            );
                          })}
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-surface p-4 text-xs">
                          <p className="font-bold uppercase tracking-wider text-slate-400">Resumen antes de confirmar</p>
                          <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                            <p><span className="text-slate-500">Postulante:</span> <strong className="text-ink">{form.apellidos}, {form.nombres}</strong></p>
                            <p><span className="text-slate-500">DNI:</span> <strong className="font-mono text-ink num">{form.dni}</strong></p>
                            <p><span className="text-slate-500">Colegio:</span> <strong className="text-ink">{form.colegio}</strong></p>
                            <p><span className="text-slate-500">WhatsApp:</span> <strong className="font-mono text-ink num">+51 {form.celular}</strong></p>
                          </div>
                        </div>

                        <div className="flex flex-col-reverse justify-between gap-3 border-t border-line pt-5 sm:flex-row">
                          <button type="button" onClick={() => setEtapa(2)} disabled={enviando} className="btn-outline !py-3">
                            <ArrowLeft size={16} /> Volver al Paso 2
                          </button>
                          <button
                            type="submit"
                            disabled={enviando || sinConvocatoria || !form.programaId}
                            className="btn-cyan !px-7 !py-3 text-base"
                          >
                            {enviando ? <Loader2 size={18} className="animate-spin" /> : <BadgeCheck size={18} />}
                            {enviando ? 'Registrando matrícula…' : 'Confirmar y matricularme'}
                          </button>
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              </form>

              <aside className="space-y-5">
                <div className="panel-dark overflow-hidden p-6">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyanx-light">Tu progreso</p>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-white num">
                      Paso {etapa}/3
                    </span>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyanx to-iris transition-all duration-300"
                      style={{ width: `${(etapa / 3) * 100}%` }}
                    />
                  </div>

                  <dl className="mt-6 space-y-3 text-xs">
                    <ResumenItem icon={IdCard} label="DNI" value={form.dni || 'Pendiente'} mono />
                    <ResumenItem
                      icon={UserRound}
                      label="Postulante"
                      value={form.nombres || form.apellidos ? `${form.nombres} ${form.apellidos}`.trim() : 'Pendiente'}
                    />
                    <ResumenItem icon={School} label="Colegio" value={form.colegio || 'Pendiente'} />
                    <ResumenItem
                      icon={GraduationCap}
                      label="Carrera"
                      value={programaSeleccionado ? programaSeleccionado.nombre : 'Por elegir'}
                    />
                  </dl>

                  <p className="mt-5 flex items-center gap-2 border-t border-white/10 pt-4 text-[11px] text-slate-400">
                    <ShieldCheck size={14} className="shrink-0 text-cyanx-light" />
                    Tus datos están protegidos y se usan solo para tu admisión al CNA.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIaTrigger((n) => n + 1)}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-cyanx/35 bg-cyanx/10 px-4 py-2.5 text-xs font-bold text-cyanx-light transition hover:bg-cyanx/20"
                  >
                    <Sparkles size={14} /> ¿Dudas en el Paso {etapa}? Pregunta a la IA
                  </button>
                </div>

                <CanalesAtencion />
              </aside>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <AsistenteIA
        mode="public"
        programas={programas}
        convocatoria={convocatoria}
        etapa={matriculaConfirmada ? null : etapa}
        form={form}
        onSelectPrograma={(p) => {
          setCampo('programaId', String(p.id));
          setEtapa(3);
        }}
        onGoToStep={(s) => setEtapa(s)}
        externalOpenSignal={iaTrigger}
      />
    </div>
  );
}

function NameField({ label, value, loading, locked, onChange }) {
  return (
    <label className="block">
      <span className="tech-label flex items-center gap-1.5">
        {label}
        {locked ? <Lock size={11} className="text-emerald-600" /> : null}
      </span>
      <div className="relative">
        <UserRound className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-slate-400" size={18} />
        {loading ? (
          <div className="skeleton h-[46px] w-full rounded-xl" />
        ) : (
          <input
            className={cn('tech-input', locked && '!border-emerald-300 !bg-emerald-50/40 font-semibold text-ink')}
            value={value}
            readOnly={locked}
            onChange={(e) => onChange(e.target.value)}
            required
            maxLength={120}
          />
        )}
      </div>
    </label>
  );
}

function ResumenItem({ icon: Icon, label, value, mono = false }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
      <Icon size={15} className="mt-0.5 shrink-0 text-cyanx-light" />
      <div className="min-w-0">
        <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{label}</dt>
        <dd className={cn('truncate text-xs font-semibold text-white', mono && 'font-mono num')}>{value}</dd>
      </div>
    </div>
  );
}

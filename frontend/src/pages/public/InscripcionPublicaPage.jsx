import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ColegioAutocomplete from '../../components/common/ColegioAutocomplete';
import CanalesAtencion from '../../components/public/CanalesAtencion';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarRange,
  Check,
  Clock3,
  FileCheck2,
  GraduationCap,
  IdCard,
  Loader2,
  Lock,
  School,
  ShieldCheck,
  Sparkles,
  UserRound,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { VerifiedSeal, WhatsAppIcon } from '../../components/common/Icons';
import { errorMessage } from '../../services/apiClient';
import * as publicApi from '../../services/publicInscripcionService';
import { mensajeCelular } from '../../utils/celular';
import { cn } from '../../utils/cn';
import { fechaCorta } from '../../utils/format';

const BENEFICIOS = [
  { icon: Zap, titulo: 'Registro en minutos', texto: 'Sin papeleo ni colas: todo desde tu celular.' },
  { icon: ShieldCheck, titulo: 'Identidad validada', texto: 'Tus nombres se recuperan desde RENIEC.' },
  { icon: FileCheck2, titulo: 'Código de registro', texto: 'Conserva el código que identifica tu inscripción.' },
];

const PASOS = [
  { titulo: 'Ingresa tu DNI', texto: 'Los 8 dígitos de tu documento.' },
  { titulo: 'Validamos tu identidad', texto: 'Consulta automática a RENIEC.' },
  { titulo: 'Elige tu programa', texto: 'Completa la ficha y regístrate.' },
];

const inicial = { dni: '', nombres: '', apellidos: '', colegio: '', celular: '', programaId: '' };

export default function InscripcionPublicaPage() {
  const [form, setForm] = useState(inicial);
  const [programas, setProgramas] = useState([]);
  const [convocatoria, setConvocatoria] = useState(null);
  const [convocatoriaLista, setConvocatoriaLista] = useState(false);
  const [consulta, setConsulta] = useState('idle');
  const [verificado, setVerificado] = useState(false);
  const [mensajeIdentidad, setMensajeIdentidad] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [registro, setRegistro] = useState(null);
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
      .catch((error) => toast.error(errorMessage(error, 'No se pudieron cargar los programas.')));
    publicApi.obtenerConvocatoria()
      .then(setConvocatoria)
      .catch(() => setConvocatoria(null))
      .finally(() => setConvocatoriaLista(true));
  }, []);

  useEffect(() => {
    if (!/^\d{8}$/.test(form.dni)) {
      setForm((prev) => ({ ...inicial, dni: prev.dni, programaId: prev.dni ? prev.programaId : '' }));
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

  const pasoActual = useMemo(() => {
    if (consulta !== 'ok') return form.dni.length === 8 ? 1 : 0;
    return form.programaId ? 3 : 2;
  }, [consulta, form.dni, form.programaId]);

  function setCampo(campo, valor) {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  }

  function nuevaInscripcion() {
    setRegistro(null);
    setForm(inicial);
    setConsulta('idle');
    setTimeout(() => dniRef.current?.focus(), 150);
  }

  async function onSubmit(event) {
    event.preventDefault();
    const errorCelular = mensajeCelular(form.celular);
    if (errorCelular) {
      toast.error(errorCelular);
      return;
    }
    setEnviando(true);
    try {
      const creada = await publicApi.registrar({ ...form, programaId: Number(form.programaId) });
      setRegistro(creada);
      toast.success('Inscripción registrada. Tu código es ' + creada.codigo + '.');
    } catch (error) {
      toast.error(errorMessage(error, 'No se pudo registrar la inscripción.'));
    } finally {
      setEnviando(false);
    }
  }

  const bloqueado = consulta === 'ok';
  const sinConvocatoria = convocatoriaLista && !convocatoria;

  return (
    <div className="min-h-screen bg-mist bg-[url('/images/pattern-grid.svg')]">
      <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 sm:px-6">
          <img
            src="/images/logo-institucion.png"
            alt="Logo del IESTP Andrés Avelino Cáceres Dorregaray"
            className="h-12 w-auto shrink-0 sm:h-14"
          />
          <div className="min-w-0 leading-tight">
            <p className="truncate font-display text-xs font-extrabold uppercase tracking-wide text-navy sm:text-sm">
              IESTP Andrés Avelino Cáceres Dorregaray
            </p>
            <p className="truncate text-[11px] font-semibold uppercase tracking-[0.18em] text-gold sm:text-xs">
              Centro de Nivelación Académica
            </p>
          </div>
          <span className="ml-auto hidden items-center gap-2 rounded-full bg-navy px-3 py-1.5 text-xs font-semibold text-white lg:inline-flex">
            <span className="h-2 w-2 animate-pulse-ring rounded-full bg-gold-soft" />
            {convocatoria?.nombre || 'CNA 2026-I'}
          </span>
          <Link to="/" className="hidden text-sm font-semibold text-navy transition hover:text-gold sm:inline-flex">← Inicio</Link>
          <Link to="/login" className="btn-primary ml-auto !py-2 sm:ml-0">
            <Lock size={15} /> <span className="hidden sm:inline">Acceso Administrativo</span><span className="sm:hidden">Acceso</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:py-12">
        <section className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-3xl bg-navy text-white shadow-lift"
          >
            <img src="/images/hero-campus.svg" alt="Ilustración del campus del instituto" className="h-44 w-full object-cover sm:h-52" />
            <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-transparent to-navy sm:h-52" />
            <div className="relative -mt-16 px-6 pb-7 sm:px-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/20 px-3 py-1 text-xs font-semibold text-gold-soft ring-1 ring-gold/40">
                <Sparkles size={13} /> Inscripciones abiertas
              </span>
              <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
                Centro de Nivelación <span className="text-gold-soft">Académica</span>
              </h1>
              <p className="mt-3 max-w-lg text-sm leading-6 text-white/75">
                Completa tu ficha de inscripción al Centro de Nivelación Académica. Valida tus datos, selecciona un programa y conserva tu código de registro.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    dniRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    setTimeout(() => dniRef.current?.focus(), 350);
                  }}
                  className="btn-primary !py-2.5"
                >
                  Iniciar mi inscripción <ArrowRight size={16} />
                </button>
                <span className="inline-flex items-center rounded-xl bg-white/10 px-3 py-2 text-xs text-white/85 num">
                  {programas.length} programas de estudio
                </span>
              </div>
              {convocatoria ? (
                <p className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs text-white/85 num">
                  <CalendarRange size={14} className="text-gold-soft" />
                  {convocatoria.nombre}: del {fechaCorta(convocatoria.fechaInicio)} al {fechaCorta(convocatoria.fechaFin)}
                </p>
              ) : null}
            </div>
          </motion.div>

          <div className="grid gap-3 sm:grid-cols-3">
            {BENEFICIOS.map((b, i) => (
              <motion.div
                key={b.titulo}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.08 }}
                className="card p-4"
              >
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-gold-pale text-gold"><b.icon size={18} /></span>
                <p className="mt-3 text-sm font-bold text-navy">{b.titulo}</p>
                <p className="mt-0.5 text-xs leading-5 text-slate-500">{b.texto}</p>
              </motion.div>
            ))}
          </div>

          <div className="card p-5">
            <p className="eyebrow">¿Cómo inscribirte?</p>
            <ol className="mt-4 space-y-0">
              {PASOS.map((paso, i) => {
                const hecho = pasoActual > i;
                const activo = pasoActual === i;
                return (
                  <li key={paso.titulo} className="relative flex gap-4 pb-5 last:pb-0">
                    {i < PASOS.length - 1 ? (
                      <span className={cn('absolute left-[17px] top-9 h-[calc(100%-2.25rem)] w-0.5 transition-colors', hecho ? 'bg-emerald-400' : 'bg-line')} />
                    ) : null}
                    <span
                      className={cn(
                        'relative grid h-9 w-9 shrink-0 place-items-center rounded-full font-display text-sm font-bold transition-all',
                        hecho && 'bg-emerald-500 text-white',
                        activo && 'bg-gold text-white ring-4 ring-gold-pale',
                        !hecho && !activo && 'bg-slate-100 text-slate-400',
                      )}
                    >
                      {hecho ? <Check size={17} strokeWidth={3} /> : i + 1}
                    </span>
                    <div className="pt-1">
                      <p className={cn('text-sm font-bold', hecho || activo ? 'text-navy' : 'text-slate-400')}>{paso.titulo}</p>
                      <p className="text-xs text-slate-500">{paso.texto}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <CanalesAtencion />
        </section>

        <section>
          <motion.form
            onSubmit={onSubmit}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card relative overflow-hidden p-6 sm:p-8 lg:sticky lg:top-24"
          >
            <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-navy via-navy-royal to-gold" />
            <div className="mb-6">
              <p className="eyebrow">Ficha de inscripción</p>
              <h2 className="font-display text-2xl font-bold text-navy">Ficha del postulante</h2>
              <p className="mt-1 text-sm text-slate-500">Todos los campos son obligatorios.</p>
            </div>

            <div className="mb-4">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="label !mb-0">DNI del postulante</span>
                <span className={cn('font-mono text-xs font-semibold num', form.dni.length === 8 ? 'text-emerald-600' : 'text-slate-400')}>
                  {form.dni.length}/8
                </span>
              </div>
              <div className="relative">
                <IdCard className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={22} />
                <input
                  ref={dniRef}
                  className={cn(
                    'w-full rounded-2xl border-2 bg-white py-4 pl-14 pr-40 font-mono text-2xl font-semibold tracking-[0.3em] text-navy outline-none transition placeholder:tracking-normal placeholder:text-slate-300 num',
                    consulta === 'ok' && 'border-emerald-400 bg-emerald-50/40',
                    consulta === 'error' && 'border-red-300',
                    consulta !== 'ok' && consulta !== 'error' && 'border-line focus:border-navy-royal focus:ring-4 focus:ring-navy-royal/10',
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
                      <motion.span key="l" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-1.5 rounded-full bg-navy/5 px-3 py-1.5 text-xs font-semibold text-navy">
                        <Loader2 size={14} className="animate-spin" /> Consultando
                      </motion.span>
                    ) : null}
                    {consulta === 'ok' && verificado ? (
                      <motion.span key="o" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm">
                        <VerifiedSeal size={15} /> Verificado RENIEC
                      </motion.span>
                    ) : null}
                  </AnimatePresence>
                </span>
              </div>
            </div>

            <AnimatePresence>
              {consulta === 'error' ? (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div role="alert" className="mb-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                    <AlertCircle size={18} className="mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold">No pudimos validar este DNI</p>
                      <p className="text-red-700/90">{mensajeIdentidad} Revisa el número o completa tus nombres manualmente.</p>
                    </div>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>

            <div className="grid gap-4 sm:grid-cols-2">
              <NameField label="Nombres" value={form.nombres} loading={consulta === 'loading'} locked={bloqueado} onChange={(v) => setCampo('nombres', v)} />
              <NameField label="Apellidos" value={form.apellidos} loading={consulta === 'loading'} locked={bloqueado} onChange={(v) => setCampo('apellidos', v)} />
            </div>

            <label className="mt-4 block">
              <span className="label">Colegio de procedencia</span>
              <div className="relative">
                <ColegioAutocomplete value={form.colegio} onChange={(valor) => setCampo('colegio', valor)} />
              </div>
            </label>

            <label className="mt-4 block">
              <span className="label">Celular (WhatsApp)</span>
              <div className="flex rounded-xl border border-line bg-white transition focus-within:border-navy-royal focus-within:ring-4 focus-within:ring-navy-royal/10 hover:border-slate-300">
                <span className="flex items-center gap-1.5 border-r border-line px-3 font-mono text-sm font-semibold text-slate-600 num">
                  <WhatsAppIcon size={17} className="text-emerald-500" /> +51
                </span>
                <input
                  className="w-full rounded-r-xl bg-transparent px-3 py-3 font-mono text-sm tracking-wider text-slate-800 outline-none placeholder:font-sans placeholder:tracking-normal placeholder:text-slate-400 num"
                  inputMode="numeric"
                  maxLength={9}
                  placeholder="9 dígitos, inicia con 9"
                  value={form.celular}
                  onChange={(e) => setCampo('celular', e.target.value.replace(/\D/g, '').slice(0, 9))}
                  aria-invalid={Boolean(form.celular.length === 9 && mensajeCelular(form.celular))}
                  required
                />
              </div>
              {form.celular.length === 9 && mensajeCelular(form.celular) ? (
                <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">{mensajeCelular(form.celular)}</p>
              ) : null}
            </label>

            <label className="mt-4 block">
              <span className="mb-1.5 flex items-center justify-between">
                <span className="label !mb-0">Programa de estudio</span>
                <span className="rounded-full bg-navy/5 px-2 py-0.5 text-[11px] font-semibold text-navy num">{programas.length} disponibles</span>
              </span>
              <div className="relative">
                <GraduationCap className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <select className="field appearance-none" value={form.programaId} onChange={(e) => setCampo('programaId', e.target.value)} required>
                  <option value="">Selecciona tu carrera</option>
                  {programas.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                </select>
              </div>
            </label>

            {sinConvocatoria ? (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                <AlertCircle size={16} /> La matrícula no está abierta en este momento.
              </div>
            ) : null}

            <motion.button
              whileTap={{ scale: 0.98 }}
              className="btn-gold mt-6 w-full !py-3.5 text-base"
              type="submit"
              disabled={enviando || sinConvocatoria}
            >
              {enviando ? <Loader2 className="animate-spin" size={19} /> : <BadgeCheck size={19} />}
              {enviando ? 'Registrando…' : 'Registrar inscripción'}
              {!enviando ? <ArrowRight size={18} /> : null}
            </motion.button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-slate-400">
              <ShieldCheck size={13} /> El código recibido confirma tu registro; no es un certificado académico.
            </p>
          </motion.form>
        </section>
      </main>

      <footer className="border-t border-line bg-white py-5 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} IESTP &quot;Andrés Avelino Cáceres Dorregaray&quot; · Centro de Nivelación Académica
      </footer>

      <AnimatePresence>
        {registro ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="registro-confirmado-titulo"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-navy-deep/75 p-4 backdrop-blur-sm"
          >
            <motion.section
              initial={{ opacity: 0, y: 22, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12 }}
              className="w-full max-w-lg rounded-3xl border border-line bg-white p-7 text-center shadow-lift sm:p-9"
            >
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-[#E8F1EE] text-navy-royal">
                <BadgeCheck size={32} />
              </span>
              <p className="eyebrow mt-5">Proceso completado</p>
              <h2 id="registro-confirmado-titulo" className="mt-2 text-2xl font-extrabold text-navy">
                Tu inscripción fue registrada
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-500">
                La ficha fue recibida por el sistema. Guarda el siguiente código para identificar tu registro ante el personal del CNA.
              </p>
              <div className="mt-6 rounded-2xl border border-[#D7E5DF] bg-[#F3F7F6] px-5 py-5">
                <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-500">Código de inscripción</span>
                <strong className="mt-2 block font-mono text-2xl font-bold tracking-wider text-navy num">{registro.codigo}</strong>
                <span className="mt-2 inline-flex rounded-full bg-white px-3 py-1 text-xs font-bold text-navy-royal ring-1 ring-line">
                  Solicitud registrada
                </span>
              </div>
              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-left text-xs leading-6 text-amber-900">
                Este código es un comprobante de registro. No es un certificado de estudios ni acredita la culminación del programa. El certificado académico solo podrá emitirse después de completar el programa y recibir la validación institucional correspondiente.
              </div>
              <button type="button" className="btn-primary mt-7 w-full !py-3.5" onClick={nuevaInscripcion}>
                Entendido <ArrowRight size={17} />
              </button>
            </motion.section>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function NameField({ label, value, loading, locked, onChange }) {
  return (
    <label className="block">
      <span className="label flex items-center gap-1.5">
        {label}
        {locked ? <Lock size={12} className="text-emerald-600" /> : null}
      </span>
      <div className="relative">
        <UserRound className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-slate-400" size={18} />
        {loading ? (
          <div className="skeleton h-[46px] w-full rounded-xl" />
        ) : (
          <input
            className={cn('field', locked && '!border-emerald-200 !bg-emerald-50/50 font-semibold text-navy')}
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

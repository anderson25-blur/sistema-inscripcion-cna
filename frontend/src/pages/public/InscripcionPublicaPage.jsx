import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, BadgeCheck, CalendarDays, Check, CheckCircle2, CircleHelp,
  IdCard, Loader2, LockKeyhole, RefreshCw, ShieldCheck, UserRound,
} from 'lucide-react';
import { toast } from 'sonner';
import ColegioAutocomplete from '../../components/common/ColegioAutocomplete';
import { WhatsAppIcon } from '../../components/common/Icons';
import { errorMessage } from '../../services/apiClient';
import * as publicApi from '../../services/publicInscripcionService';
import { mensajeCelular } from '../../utils/celular';

const INITIAL = { dni: '', nombres: '', apellidos: '', colegio: '', celular: '', programaId: '' };
const STEPS = ['Identificación', 'Datos académicos', 'Confirmación'];

function fecha(value) {
  if (!value) return 'No disponible';
  const parsed = new Date(value + 'T00:00:00');
  return Number.isNaN(parsed.getTime()) ? value : new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'long', year: 'numeric' }).format(parsed);
}

function NameInput({ label, value, onChange, locked, placeholder }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <div className="relative">
        <UserRound size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input className="field !pl-10" value={value} onChange={(event) => onChange(event.target.value)} readOnly={locked} maxLength={120} placeholder={placeholder} required />
      </div>
    </label>
  );
}

export default function InscripcionPublicaPage() {
  const [form, setForm] = useState(INITIAL);
  const [programas, setProgramas] = useState([]);
  const [convocatoria, setConvocatoria] = useState(null);
  const [catalogoCargando, setCatalogoCargando] = useState(true);
  const [catalogoError, setCatalogoError] = useState('');
  const [consulta, setConsulta] = useState('idle');
  const [verificado, setVerificado] = useState(false);
  const [mensajeIdentidad, setMensajeIdentidad] = useState('');
  const [step, setStep] = useState(0);
  const [enviando, setEnviando] = useState(false);
  const [registro, setRegistro] = useState(null);
  const dniRef = useRef(null);

  useEffect(() => {
    let active = true;
    Promise.allSettled([publicApi.listarProgramas(), publicApi.obtenerConvocatoria()]).then(([programResult, callResult]) => {
      if (!active) return;
      if (programResult.status === 'fulfilled' && Array.isArray(programResult.value)) {
        setProgramas(programResult.value);
      } else {
        setCatalogoError(errorMessage(programResult.reason, 'No se pudo cargar la oferta de programas.'));
      }
      if (callResult.status === 'fulfilled') setConvocatoria(callResult.value);
      setCatalogoCargando(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!/^\d{8}$/.test(form.dni)) {
      setConsulta('idle');
      setVerificado(false);
      setMensajeIdentidad('');
      return undefined;
    }

    let active = true;
    setConsulta('loading');
    setMensajeIdentidad('Consultando el servicio de identidad…');
    publicApi.consultarDni(form.dni).then((data) => {
      if (!active) return;
      const valid = Boolean(data?.verificado);
      setVerificado(valid);
      setConsulta('success');
      setMensajeIdentidad(data?.mensaje || (valid ? 'Identidad validada.' : 'Consulta recibida. Revisa los nombres antes de continuar.'));
      setForm((previous) => ({
        ...previous,
        nombres: data?.nombres || previous.nombres,
        apellidos: data?.apellidos || previous.apellidos,
      }));
    }).catch((error) => {
      if (!active) return;
      setVerificado(false);
      setConsulta('manual');
      setMensajeIdentidad(errorMessage(error, 'El servicio de identidad no está disponible. Puedes completar tus nombres manualmente.'));
    });
    return () => { active = false; };
  }, [form.dni]);

  useEffect(() => {
    const selected = new URLSearchParams(window.location.search).get('programa');
    if (selected && programas.some((item) => String(item.id) === selected)) {
      setForm((previous) => ({ ...previous, programaId: selected }));
    }
  }, [programas]);

  function updateField(field, value) {
    if (field === 'dni') {
      setForm((previous) => ({ ...previous, dni: value.replace(/\D/g, '').slice(0, 8), nombres: '', apellidos: '' }));
      setVerificado(false);
      setConsulta('idle');
      return;
    }
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  function validateStep(current) {
    if (current === 0) {
      if (!/^\d{8}$/.test(form.dni)) return 'Ingresa los 8 dígitos de tu DNI.';
      if (consulta === 'loading') return 'Espera a que termine la consulta de identidad.';
      if (!form.nombres.trim()) return 'Completa tus nombres.';
      if (!form.apellidos.trim()) return 'Completa tus apellidos.';
    }
    if (current === 1) {
      if (!form.colegio.trim()) return 'Indica tu colegio de procedencia.';
      const phoneError = mensajeCelular(form.celular);
      if (phoneError) return phoneError;
      if (!form.programaId) return 'Selecciona un programa de estudio.';
      if (!convocatoria) return 'No hay una convocatoria activa para recibir inscripciones.';
    }
    return '';
  }

  function avanzar() {
    const error = validateStep(step);
    if (error) {
      toast.error(error);
      return;
    }
    setStep((current) => Math.min(current + 1, 2));
  }

  function retroceder() {
    setStep((current) => Math.max(current - 1, 0));
  }

  async function registrar(event) {
    event.preventDefault();
    const error = validateStep(0) || validateStep(1);
    if (error) {
      toast.error(error);
      return;
    }
    setEnviando(true);
    try {
      const result = await publicApi.registrar({ ...form, dni: form.dni.trim(), nombres: form.nombres.trim(), apellidos: form.apellidos.trim(), colegio: form.colegio.trim(), programaId: Number(form.programaId) });
      setRegistro(result);
      toast.success('Inscripción registrada correctamente.');
    } catch (requestError) {
      toast.error(errorMessage(requestError, 'No se pudo registrar la inscripción. Revisa los datos e inténtalo nuevamente.'));
    } finally {
      setEnviando(false);
    }
  }

  function nuevaInscripcion() {
    setRegistro(null);
    setForm(INITIAL);
    setConsulta('idle');
    setVerificado(false);
    setMensajeIdentidad('');
    setStep(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => dniRef.current?.focus(), 250);
  }

  if (registro) {
    return (
      <div className="enroll-shell">
        <header className="enroll-header">
          <div className="enroll-header-inner">
            <Link to="/" className="portal-brand">
              <img src="/images/logo-institucion.png" alt="Logotipo institucional" />
              <span><strong>IESTP Andrés Avelino Cáceres Dorregaray</strong><small>Centro de Nivelación Académica</small></span>
            </Link>
            <Link to="/" className="enroll-back">Volver al portal</Link>
          </div>
        </header>
        <main className="enroll-main">
          <section className="enroll-success">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-emerald-50 text-emerald-700"><CheckCircle2 size={34} /></span>
            <p className="eyebrow mt-6">Registro recibido</p>
            <h1 className="mt-2 text-2xl font-extrabold text-navy">Tu inscripción fue registrada</h1>
            <p className="mt-3 text-sm leading-7 text-slate-500">La ficha fue recibida por el sistema. Conserva este código para identificar tu registro ante el personal del CNA.</p>
            <div className="enroll-success-code">{registro.codigo || 'REGISTRO OK'}</div>
            <div className="enroll-alert text-left">Este código confirma la recepción de tu ficha; no es un certificado académico ni acredita la culminación de estudios.</div>
            <button className="btn-primary mt-7 w-full" type="button" onClick={nuevaInscripcion}>Registrar otra ficha <ArrowRight size={16} /></button>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="enroll-shell">
      <header className="enroll-header">
        <div className="enroll-header-inner">
          <Link to="/" className="portal-brand">
            <img src="/images/logo-institucion.png" alt="Logotipo institucional" />
            <span><strong>IESTP Andrés Avelino Cáceres Dorregaray</strong><small>Centro de Nivelación Académica</small></span>
          </Link>
          <Link to="/login" className="btn-ghost !min-h-[40px] !text-xs"><LockKeyhole size={14} /> Acceso administrativo</Link>
        </div>
      </header>

      <main className="enroll-main">
        <section className="enroll-heading">
          <small>Proceso digital de inscripción</small>
          <h1>Ficha de registro de postulantes</h1>
          <p>Completa la información solicitada en tres etapas. Verifica los datos antes de confirmar el envío de tu ficha.</p>
        </section>

        <div className="enroll-layout">
          <form className="enroll-card enroll-card-main" onSubmit={step === 2 ? registrar : (event) => { event.preventDefault(); avanzar(); }}>
            <div className="enroll-progress" aria-label="Progreso de inscripción">
              {STEPS.map((title, index) => (
                <div key={title} className={'enroll-progress-step ' + (index === step ? 'active' : index < step ? 'done' : '')}>
                  <span>{index < step ? '✓' : '0' + (index + 1)}</span><strong>{title}</strong>
                </div>
              ))}
            </div>

            {step === 0 ? (
              <section>
                <h2 className="enroll-step-title">Identificación del postulante</h2>
                <p className="enroll-step-copy">Ingresa tu documento y revisa los datos de identidad. Si el servicio de consulta no responde, podrás completar los nombres manualmente.</p>
                <label className="block">
                  <span className="label">Documento Nacional de Identidad (DNI)</span>
                  <div className="relative">
                    <IdCard size={19} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input ref={dniRef} className="field !pl-12 font-mono !text-lg !tracking-[.18em]" inputMode="numeric" autoComplete="off" maxLength={8} placeholder="00000000" value={form.dni} onChange={(event) => updateField('dni', event.target.value)} required aria-describedby="dni-ayuda" />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-400">{form.dni.length}/8</span>
                  </div>
                  <span id="dni-ayuda" className="enroll-hint">El DNI debe contener exactamente ocho dígitos.</span>
                </label>
                {consulta === 'loading' && <p className="mt-4 flex items-center gap-2 text-xs font-bold text-blue-700"><Loader2 size={15} className="animate-spin" /> Consultando identidad…</p>}
                {consulta === 'success' && <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs leading-6 text-emerald-800"><span className="flex items-center gap-2 font-extrabold"><BadgeCheck size={15} /> {verificado ? 'Identidad validada' : 'Consulta completada'}</span>{mensajeIdentidad}</div>}
                {consulta === 'manual' && <div className="enroll-alert mt-4"><span className="flex items-center gap-2 font-extrabold"><CircleHelp size={15} /> Validación manual</span>{mensajeIdentidad}</div>}
                <div className="enroll-field-grid mt-5">
                  <NameInput label="Nombres" value={form.nombres} onChange={(value) => updateField('nombres', value)} locked={verificado} placeholder="Escribe tus nombres" />
                  <NameInput label="Apellidos" value={form.apellidos} onChange={(value) => updateField('apellidos', value)} locked={verificado} placeholder="Escribe tus apellidos" />
                </div>
                {verificado && <p className="enroll-hint flex items-center gap-2"><LockKeyhole size={12} /> Los datos de identidad validados están protegidos contra edición.</p>}
              </section>
            ) : null}

            {step === 1 ? (
              <section>
                <h2 className="enroll-step-title">Información académica y contacto</h2>
                <p className="enroll-step-copy">Indica la institución educativa donde culminaste tus estudios y selecciona el programa al que deseas postular.</p>
                <label className="block">
                  <span className="label">Colegio de procedencia</span>
                  <ColegioAutocomplete value={form.colegio} onChange={(value) => updateField('colegio', value)} />
                </label>
                <label className="mt-5 block">
                  <span className="label">Celular de contacto / WhatsApp</span>
                  <div className="flex items-center rounded-xl border border-slate-200 bg-white focus-within:border-blue-600 focus-within:ring-4 focus-within:ring-blue-600/10">
                    <span className="flex min-h-[48px] items-center gap-2 border-r border-slate-200 px-3 text-xs font-extrabold text-slate-600"><WhatsAppIcon size={17} /> +51</span>
                    <input className="min-w-0 flex-1 bg-transparent px-3 py-3 font-mono text-sm tracking-wider outline-none" inputMode="numeric" autoComplete="tel-national" maxLength={9} placeholder="9 dígitos, inicia con 9" value={form.celular} onChange={(event) => updateField('celular', event.target.value.replace(/\D/g, '').slice(0, 9))} required />
                  </div>
                  {form.celular.length > 0 && mensajeCelular(form.celular) && <span className="mt-2 block text-xs font-bold text-red-600">{mensajeCelular(form.celular)}</span>}
                </label>
                <label className="mt-5 block">
                  <span className="label">Programa de estudio</span>
                  <select className="field" value={form.programaId} onChange={(event) => updateField('programaId', event.target.value)} required>
                    <option value="">Selecciona un programa disponible</option>
                    {programas.map((programa) => <option key={programa.id} value={programa.id}>{programa.nombre}</option>)}
                  </select>
                  {catalogoError && <span className="mt-2 block text-xs text-red-600">{catalogoError}</span>}
                </label>
                {!convocatoria && !catalogoCargando && <div className="enroll-alert mt-5">No se encontró una convocatoria activa dentro de su periodo de inscripción. El envío de fichas permanece deshabilitado.</div>}
              </section>
            ) : null}

            {step === 2 ? (
              <section>
                <h2 className="enroll-step-title">Revisa tu información</h2>
                <p className="enroll-step-copy">Confirma que todos los datos sean correctos. Al enviar, se registrará una solicitud en la convocatoria vigente.</p>
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {[
                    ['DNI', form.dni], ['Nombres', form.nombres], ['Apellidos', form.apellidos],
                    ['Colegio', form.colegio], ['Celular', '+51 ' + form.celular],
                    ['Programa', programas.find((item) => String(item.id) === String(form.programaId))?.nombre || 'No seleccionado'],
                    ['Convocatoria', convocatoria?.nombre || 'No disponible'],
                  ].map(([label, value]) => <div key={label} className="grid grid-cols-[115px_1fr] gap-3 px-4 py-3 text-xs"><span className="font-bold text-slate-500">{label}</span><strong className="break-words text-slate-800">{value}</strong></div>)}
                </div>
              </section>
            ) : null}

            <div className="enroll-actions">
              <button type="button" className="btn-ghost" onClick={step === 0 ? () => window.location.assign('/') : retroceder}>
                <ArrowLeft size={15} /> {step === 0 ? 'Volver al portal' : 'Anterior'}
              </button>
              {step < 2 ? (
                <button type="submit" className="btn-primary" disabled={catalogoCargando || (step === 1 && (!convocatoria || programas.length === 0))}>
                  Continuar <ArrowRight size={15} />
                </button>
              ) : (
                <button type="submit" className="btn-gold" disabled={enviando || !convocatoria}>
                  {enviando ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                  {enviando ? 'Registrando ficha…' : 'Confirmar inscripción'}
                </button>
              )}
            </div>
          </form>

          <aside className="enroll-card enroll-sidebar">
            <span className="eyebrow">Resumen del proceso</span>
            <h2 className="mt-2 text-lg font-extrabold text-navy">Información importante</h2>
            <div className="mt-5 space-y-4">
              <div className="flex gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600"><CalendarDays size={17} /></span><div><p className="text-xs font-extrabold text-slate-800">{convocatoria?.nombre || 'Convocatoria no disponible'}</p><p className="mt-1 text-[10px] leading-5 text-slate-500">{convocatoria ? 'Del ' + fecha(convocatoria.fechaInicio) + ' al ' + fecha(convocatoria.fechaFin) : 'No se confirmó un periodo de inscripción activo.'}</p></div></div>
              <div className="flex gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600"><ShieldCheck size={17} /></span><div><p className="text-xs font-extrabold text-slate-800">Protección de información</p><p className="mt-1 text-[10px] leading-5 text-slate-500">Evita compartir tus datos y conserva el código de registro recibido.</p></div></div>
              <div className="flex gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600"><CircleHelp size={17} /></span><div><p className="text-xs font-extrabold text-slate-800">¿Necesitas ayuda?</p><p className="mt-1 text-[10px] leading-5 text-slate-500">Comunícate con los canales de atención publicados por la institución.</p></div></div>
            </div>
            {catalogoError && <div className="enroll-alert mt-5">{catalogoError}</div>}
            <div className="mt-6 border-t border-slate-100 pt-4 text-[10px] leading-6 text-slate-400">Todos los campos son obligatorios. La inscripción estará sujeta a las condiciones de la convocatoria vigente.</div>
          </aside>
        </div>
      </main>
    </div>
  );
}

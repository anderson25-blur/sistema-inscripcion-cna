import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  Award,
  CalendarDays,
  CheckCircle2,
  Download,
  ExternalLink,
  GraduationCap,
  Loader2,
  QrCode,
  Search,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import EmptyState from '../../components/common/EmptyState';
import InstitutionalLogo from '../../components/common/InstitutionalLogo';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import * as api from '../../services/adminInscripcionService';
import { errorMessage } from '../../services/apiClient';
import { cn } from '../../utils/cn';
import { avatarTone, iniciales } from '../../utils/format';

function hoyIso() {
  const ahora = new Date();
  const y = ahora.getFullYear();
  const m = String(ahora.getMonth() + 1).padStart(2, '0');
  const d = String(ahora.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function fechaLargaEs(iso) {
  if (!iso) return '';
  return new Date(`${iso}T00:00:00`).toLocaleDateString('es-PE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function CertificadosPage() {
  const [searchParams] = useSearchParams();
  const idInicial = searchParams.get('id');

  const [q, setQ] = useState('');
  const [soloVerificadas, setSoloVerificadas] = useState(false);
  const [lista, setLista] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seleccionado, setSeleccionado] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [descargando, setDescargando] = useState(false);

  const [opciones, setOpciones] = useState({
    horas: '120 horas académicas',
    mencion: 'Culminación satisfactoria de los estudios del programa técnico.',
    firmante: 'Dirección Académica · CNA',
    cargo: 'IESTP Andrés Avelino Cáceres Dorregaray',
    fechaEmision: hoyIso(),
  });

  const busqueda = useDebouncedValue(q.trim(), 250);

  useEffect(() => {
    let activo = true;
    setLoading(true);
    api.listar({
      q: busqueda || undefined,
      estado: soloVerificadas ? 'VERIFICADA' : undefined,
      page: 0,
      size: 40,
      sortBy: 'fecha',
      sortDir: 'desc',
    })
      .then((res) => {
        if (!activo) return;
        const validos = (res.content || []).filter((item) => item.estado !== 'ANULADA');
        setLista(validos);
        setSeleccionado((prev) => {
          if (idInicial) {
            const encontrado = validos.find((i) => String(i.id) === String(idInicial));
            if (encontrado) return encontrado;
          }
          if (prev && validos.some((i) => i.id === prev.id)) return prev;
          return validos[0] || null;
        });
      })
      .catch((error) => toast.error(errorMessage(error, 'No se pudieron cargar los egresados.')))
      .finally(() => {
        if (activo) setLoading(false);
      });
    return () => {
      activo = false;
    };
  }, [busqueda, soloVerificadas, idInicial]);

  const urlVerificacion = useMemo(
    () => (seleccionado ? `${window.location.origin}/verificar/${seleccionado.codigo}` : ''),
    [seleccionado],
  );

  useEffect(() => {
    if (!urlVerificacion) {
      setQrDataUrl('');
      return;
    }
    QRCode.toDataURL(urlVerificacion, {
      width: 220,
      margin: 1,
      color: { dark: '#0F172A', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [urlVerificacion]);

  async function descargarPdf() {
    if (!seleccionado) return;
    setDescargando(true);
    try {
      await api.descargarCertificado(seleccionado.id, opciones);
      toast.success(`Certificado PDF de ${seleccionado.nombres} ${seleccionado.apellidos} descargado.`);
    } catch (error) {
      toast.error(errorMessage(error, 'No se pudo generar el certificado PDF.'));
    } finally {
      setDescargando(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Emisión oficial con QR"
        title="Certificados de Culminación"
        description="Selecciona al estudiante que culminó su carrera, personaliza la mención y descarga su certificado PDF profesional con verificación QR."
        actions={seleccionado ? (
          <button type="button" className="btn-cyan" onClick={descargando ? undefined : descargarPdf} disabled={descargando}>
            {descargando ? <Loader2 size={17} className="animate-spin" /> : <Download size={17} />}
            {descargando ? 'Generando PDF…' : 'Descargar Certificado PDF'}
          </button>
        ) : null}
      />

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.35fr]">
        <div className="space-y-5">
          <div className="panel p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="kicker"><UserCheck size={13} /> 1. Elegir titular</p>
              <button
                type="button"
                onClick={() => setSoloVerificadas((v) => !v)}
                className={cn(
                  'rounded-lg px-2.5 py-1 text-[11px] font-bold transition',
                  soloVerificadas ? 'bg-iris-pale text-iris-dark ring-1 ring-iris/30' : 'bg-surface text-slate-500 hover:text-ink',
                )}
              >
                {soloVerificadas ? 'Solo verificadas' : 'Todas activas'}
              </button>
            </div>

            <div className="relative mt-3">
              <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                className="tech-input !py-2.5"
                placeholder="Buscar por DNI, nombres o apellidos…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>

            <div className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-14 rounded-xl" />)
              ) : lista.length === 0 ? (
                <EmptyState
                  title="Sin estudiantes elegibles"
                  message="No hay inscripciones activas que coincidan con tu búsqueda."
                />
              ) : (
                lista.map((item) => {
                  const active = seleccionado?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSeleccionado(item)}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-xl border p-3 text-left transition',
                        active
                          ? 'border-cyanx bg-cyanx-pale/60 ring-2 ring-cyanx/20'
                          : 'border-line bg-white hover:border-slate-300 hover:bg-surface',
                      )}
                    >
                      <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-xl font-display text-xs font-bold', avatarTone(item.dni))}>
                        {iniciales(item.nombres, item.apellidos)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-ink">{item.apellidos}, {item.nombres}</p>
                        <p className="truncate text-xs text-slate-500">{item.programa}</p>
                      </div>
                      <StatusBadge value={item.estado} />
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="panel space-y-4 p-5">
            <p className="kicker"><Sparkles size={13} /> 2. Datos del certificado</p>
            <div className="grid gap-3.5 sm:grid-cols-2">
              <label className="block">
                <span className="tech-label">Carga horaria</span>
                <input
                  className="tech-select"
                  value={opciones.horas}
                  onChange={(e) => setOpciones((o) => ({ ...o, horas: e.target.value }))}
                  maxLength={60}
                />
              </label>
              <label className="block">
                <span className="tech-label">Fecha de emisión</span>
                <input
                  type="date"
                  className="tech-select font-mono num"
                  value={opciones.fechaEmision}
                  onChange={(e) => setOpciones((o) => ({ ...o, fechaEmision: e.target.value }))}
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="tech-label">Mención de culminación</span>
                <textarea
                  className="tech-select min-h-20 resize-y"
                  value={opciones.mencion}
                  onChange={(e) => setOpciones((o) => ({ ...o, mencion: e.target.value }))}
                  maxLength={220}
                />
              </label>
              <label className="block">
                <span className="tech-label">Autoridad firmante</span>
                <input
                  className="tech-select"
                  value={opciones.firmante}
                  onChange={(e) => setOpciones((o) => ({ ...o, firmante: e.target.value }))}
                  maxLength={80}
                />
              </label>
              <label className="block">
                <span className="tech-label">Cargo / Institución</span>
                <input
                  className="tech-select"
                  value={opciones.cargo}
                  onChange={(e) => setOpciones((o) => ({ ...o, cargo: e.target.value }))}
                  maxLength={90}
                />
              </label>
            </div>
          </div>
        </div>

        <section className="space-y-4">
          <div className="panel overflow-hidden p-4 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award size={18} className="text-cyanx-dark" />
                <h2 className="font-display text-base font-bold text-ink">Vista previa en vivo (A4 Horizontal)</h2>
              </div>
              {seleccionado ? (
                <Link
                  to={`/verificar/${seleccionado.codigo}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-surface px-3 py-1.5 text-xs font-semibold text-cyanx-dark hover:underline"
                >
                  <QrCode size={14} /> Probar enlace QR <ExternalLink size={12} />
                </Link>
              ) : null}
            </div>

            {seleccionado ? (
              <div className="relative overflow-hidden rounded-xl border-[6px] border-ink bg-white p-1 shadow-elevated">
                <div className="relative border border-cyanx bg-white px-5 py-6 sm:px-8 sm:py-7">
                  <div className="absolute inset-x-0 top-0 flex h-1.5">
                    <span className="w-3/5 bg-cyanx" />
                    <span className="w-2/5 bg-indigo-600" />
                  </div>

                  <header className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
                    <div className="flex items-center gap-3">
                      <InstitutionalLogo className="h-12 w-12 shrink-0 sm:h-14 sm:w-14" />
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-cyanx-dark">
                          República del Perú · Educación Superior Tecnológica
                        </p>
                        <p className="font-display text-xs font-bold text-ink sm:text-sm">
                          I.E.S.T.P. «Andrés Avelino Cáceres Dorregaray»
                        </p>
                        <p className="text-[11px] font-bold text-indigo-600">Centro de Nivelación Académica (CNA)</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Registro</p>
                      <p className="font-mono text-xs font-bold text-ink sm:text-sm">{seleccionado.codigo}</p>
                      <p className="text-[10px] font-semibold text-cyanx-dark">{seleccionado.convocatoria}</p>
                    </div>
                  </header>

                  <div className="py-5 text-center sm:py-6">
                    <h3 className="font-display text-lg font-extrabold tracking-tight text-ink sm:text-2xl">
                      CERTIFICADO DE CULMINACIÓN DE CARRERA
                    </h3>
                    <div className="mx-auto mt-2 h-0.5 w-32 bg-gradient-to-r from-cyanx to-indigo-600" />

                    <p className="mt-4 text-xs text-slate-500">Se otorga el presente certificado académico a:</p>
                    <p className="mt-1.5 font-display text-xl font-bold uppercase text-ink sm:text-2xl">
                      {seleccionado.nombres} {seleccionado.apellidos}
                    </p>
                    <p className="mt-1 font-mono text-xs font-bold text-cyanx-dark num">
                      DNI N.° {seleccionado.dni}
                    </p>

                    <p className="mx-auto mt-4 max-w-xl text-xs leading-5 text-slate-600">
                      Por haber culminado satisfactoriamente el plan de estudios y módulos formativos correspondientes a la carrera técnica de:
                    </p>
                    <p className="mt-1.5 font-display text-base font-bold uppercase text-indigo-700 sm:text-lg">
                      « {seleccionado.programa} »
                    </p>
                    <p className="mx-auto mt-2 max-w-xl text-[11px] leading-5 text-slate-500">
                      Convocatoria {seleccionado.convocatoria} · Duración: <strong className="text-ink">{opciones.horas}</strong>. {opciones.mencion}
                    </p>
                    <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] italic text-slate-500">
                      <CalendarDays size={12} /> Emitido el {fechaLargaEs(opciones.fechaEmision)}
                    </p>
                  </div>

                  <footer className="mt-3 grid items-end gap-4 border-t border-slate-200 pt-4 sm:grid-cols-[1fr_1fr_auto]">
                    <div className="text-center">
                      <div className="mx-auto w-36 border-t border-slate-400 pt-1.5">
                        <p className="text-[11px] font-bold text-ink">{opciones.firmante}</p>
                        <p className="text-[9px] text-slate-500">{opciones.cargo}</p>
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="mx-auto w-36 border-t border-slate-400 pt-1.5">
                        <p className="text-[11px] font-bold text-ink">Secretaría Académica · CNA</p>
                        <p className="text-[9px] text-slate-500">Registro y Certificación</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-surface p-2 text-center">
                      {qrDataUrl ? (
                        <img src={qrDataUrl} alt={`QR ${seleccionado.codigo}`} className="h-20 w-20 rounded" />
                      ) : (
                        <div className="grid h-20 w-20 place-items-center text-slate-400"><QrCode size={28} /></div>
                      )}
                      <span className="mt-1 text-[8px] font-bold uppercase tracking-wider text-cyanx-dark">Verificación QR</span>
                      <span className="font-mono text-[9px] font-bold text-ink">{seleccionado.codigo}</span>
                    </div>
                  </footer>
                </div>
              </div>
            ) : (
              <EmptyState title="Selecciona un estudiante" message="Elige un registro de la izquierda para previsualizar y descargar su certificado con QR." />
            )}
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-cyanx/25 bg-cyanx-pale/60 px-5 py-3.5 text-xs text-ink">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-cyanx-dark" />
            <p className="leading-5">
              El PDF descargado incluye el escudo institucional, los datos oficiales de culminación de carrera y un{' '}
              <strong>código QR verificable en línea</strong> que al escanearse confirma la autenticidad del certificado en tiempo real.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

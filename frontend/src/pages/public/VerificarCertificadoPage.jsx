import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  GraduationCap,
  Loader2,
  QrCode,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { errorMessage } from '../../services/apiClient';
import { verificarCertificado } from '../../services/publicInscripcionService';
import { cn } from '../../utils/cn';

export default function VerificarCertificadoPage() {
  const { codigo: codigoUrl } = useParams();
  const navigate = useNavigate();
  const [inputCodigo, setInputCodigo] = useState(codigoUrl || '');
  const [loading, setLoading] = useState(Boolean(codigoUrl));
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!codigoUrl) {
      setResultado(null);
      setError('');
      setLoading(false);
      return;
    }
    setInputCodigo(codigoUrl);
    let activo = true;
    setLoading(true);
    setError('');
    verificarCertificado(codigoUrl)
      .then((data) => {
        if (activo) setResultado(data);
      })
      .catch((err) => {
        if (activo) {
          setResultado(null);
          setError(errorMessage(err, 'No se encontró un certificado válido con ese código.'));
        }
      })
      .finally(() => {
        if (activo) setLoading(false);
      });
    return () => {
      activo = false;
    };
  }, [codigoUrl]);

  function onBuscar(event) {
    event.preventDefault();
    const limpio = inputCodigo.trim().toUpperCase();
    if (!limpio) return;
    navigate(`/verificar/${encodeURIComponent(limpio)}`);
  }

  return (
    <div className="tech-grid-bg min-h-screen">
      <header className="border-b border-white/10 bg-ink text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link to="/" className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-white p-1 ring-1 ring-cyanx/40">
              <img src="/images/logo-institucion.png" alt="IESTP AACD" className="h-full w-full object-contain" />
            </div>
            <div>
              <p className="font-display text-xs font-bold uppercase tracking-wide sm:text-sm">
                IESTP Andrés Avelino Cáceres Dorregaray
              </p>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-cyanx-light">
                Verificación Oficial de Certificados
              </p>
            </div>
          </Link>
          <Link to="/" className="btn border border-white/15 bg-white/5 !py-2 text-xs text-slate-200 hover:bg-white/10">
            <ArrowLeft size={14} /> Portal principal
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="panel overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-cyanx via-indigo-600 to-iris" />
          <div className="p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-ink text-cyanx-light">
                <QrCode size={22} />
              </span>
              <div>
                <p className="kicker">Autenticidad QR</p>
                <h1 className="font-display text-2xl font-bold text-ink">Validar Certificado Académico</h1>
              </div>
            </div>

            <form onSubmit={onBuscar} className="mt-6 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  className="tech-input font-mono uppercase"
                  placeholder="Ej. CNA-000001"
                  value={inputCodigo}
                  onChange={(e) => setInputCodigo(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn-cyan !px-6" disabled={loading}>
                {loading ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
                Verificar código
              </button>
            </form>

            {loading ? (
              <div className="mt-8 space-y-3 rounded-2xl border border-line bg-surface p-6">
                <div className="skeleton h-6 w-48" />
                <div className="skeleton h-10 w-full" />
                <div className="skeleton h-20 w-full" />
              </div>
            ) : error ? (
              <div className="mt-8 flex items-start gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-900">
                <ShieldAlert size={26} className="mt-0.5 shrink-0 text-rose-600" />
                <div>
                  <h2 className="font-display text-lg font-bold">Certificado no encontrado o inválido</h2>
                  <p className="mt-1 text-sm text-rose-700">{error}</p>
                </div>
              </div>
            ) : resultado ? (
              <div
                className={cn(
                  'mt-8 overflow-hidden rounded-2xl border',
                  resultado.valido ? 'border-emerald-200 bg-emerald-50/40' : 'border-rose-200 bg-rose-50/50',
                )}
              >
                <div className={cn('flex items-center gap-3 px-6 py-4 text-white', resultado.valido ? 'bg-ink' : 'bg-rose-700')}>
                  {resultado.valido ? (
                    <CheckCircle2 size={22} className="shrink-0 text-emerald-400" />
                  ) : (
                    <ShieldAlert size={22} className="shrink-0 text-white" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-base font-bold">
                      {resultado.valido ? 'Certificado Auténtico y Verificado' : 'Registro Anulado'}
                    </p>
                    <p className="text-xs text-slate-300">{resultado.mensaje}</p>
                  </div>
                  <span className="rounded-lg bg-white/10 px-3 py-1 font-mono text-xs font-bold text-cyanx-light">
                    {resultado.codigo}
                  </span>
                </div>

                <dl className="grid gap-4 p-6 text-sm sm:grid-cols-2">
                  <div className="rounded-xl border border-line bg-white p-4 sm:col-span-2">
                    <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Egresado / Titular</dt>
                    <dd className="mt-1 flex items-center gap-2 font-display text-lg font-bold text-ink">
                      <Award size={19} className="text-cyanx-dark" /> {resultado.nombreCompleto}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-line bg-white p-4">
                    <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400">DNI</dt>
                    <dd className="mt-1 font-mono font-bold text-ink num">{resultado.dniEnmascarado}</dd>
                  </div>
                  <div className="rounded-xl border border-line bg-white p-4">
                    <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Convocatoria</dt>
                    <dd className="mt-1 font-semibold text-ink">{resultado.convocatoria}</dd>
                  </div>
                  <div className="rounded-xl border border-line bg-white p-4 sm:col-span-2">
                    <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Carrera culminada</dt>
                    <dd className="mt-1 flex items-center gap-2 font-bold text-indigo-700">
                      <GraduationCap size={18} /> {resultado.programa}
                    </dd>
                  </div>
                </dl>
              </div>
            ) : null}
          </div>
        </motion.section>
      </main>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, CalendarCheck2, GraduationCap, Megaphone, Sparkles, Users } from 'lucide-react';
import { toast } from 'sonner';
import EmptyState from '../../components/common/EmptyState';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { errorMessage } from '../../services/apiClient';
import { resumen } from '../../services/adminInscripcionService';
import { avatarTone, iniciales } from '../../utils/format';
import { ESTADO_CHART, ESTADO_LABEL } from '../../utils/labels';

const VACIO = {
  total: 0,
  inscritosHoy: 0,
  programasActivos: 0,
  convocatoriaVigente: null,
  porPrograma: [],
  porEstado: [],
  recientes: [],
};

function abreviar(nombre = '') {
  return nombre.length > 22 ? `${nombre.slice(0, 20)}…` : nombre;
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="rounded-xl border border-slate-200 bg-ink px-3.5 py-2.5 text-xs text-white shadow-elevated">
      <p className="font-semibold text-cyanx-light">{label || item.payload.programa}</p>
      <p className="mt-0.5 font-mono num">{item.value} postulante(s)</p>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(VACIO);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    resumen()
      .then(setData)
      .catch((error) => toast.error(errorMessage(error, 'No se pudo cargar el resumen.')))
      .finally(() => setLoading(false));
  }, []);

  const estadosOrdenados = ['REGISTRADA', 'VERIFICADA', 'ANULADA'].map((clave) => {
    const encontrado = data.porEstado.find((e) => e.estado === clave);
    const totalEstado = encontrado ? encontrado.total : 0;
    const porcentaje = data.total > 0 ? Math.round((totalEstado / data.total) * 100) : 0;
    return {
      estado: clave,
      nombre: ESTADO_LABEL[clave] || clave,
      total: totalEstado,
      porcentaje,
      color: ESTADO_CHART[clave] || '#06B6D4',
    };
  });

  return (
    <div className="space-y-6">
      <section className="hero-mesh relative overflow-hidden rounded-3xl border border-white/10 p-6 text-white shadow-elevated sm:p-8">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyanx/35 bg-cyanx/10 px-3 py-1 text-xs font-semibold text-cyanx-light">
              <Sparkles size={13} /> Centro de control · {data.convocatoriaVigente || 'Sin convocatoria activa'}
            </span>
            <h1 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
              Bienvenido, <span className="text-cyanx-light">{user?.usuario}</span>
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-300">
              Monitorea en tiempo real el avance de matrículas por carrera, valida postulantes y gestiona las convocatorias vigentes.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/admin/inscripciones" className="btn-cyan !py-2.5">
              Gestionar postulantes <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Matrículas" value={data.total} hint="Histórico" icon={Users} tone="cyan" loading={loading} />
        <StatCard label="Registros Hoy" value={data.inscritosHoy} hint="Lima (UTC-5)" icon={CalendarCheck2} tone="iris" delay={0.05} loading={loading} />
        <StatCard label="Carreras Activas" value={data.programasActivos} hint="En ficha pública" icon={GraduationCap} tone="indigo" delay={0.1} loading={loading} />
        <StatCard
          label="Convocatoria Actual"
          value={data.convocatoriaVigente || 'Ninguna'}
          hint={data.convocatoriaVigente ? 'Abierta' : 'Cerrada'}
          icon={Megaphone}
          tone="ink"
          delay={0.15}
          loading={loading}
          mono={false}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-12">
        <motion.article
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="panel p-6 xl:col-span-7"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="kicker">Demanda académica</p>
              <h2 className="mt-1 font-display text-xl font-bold text-ink">Postulantes por carrera</h2>
            </div>
            <span className="rounded-xl bg-surface px-3 py-1.5 font-mono text-xs font-semibold text-slate-600 num">
              {data.porPrograma.length} programas
            </span>
          </div>

          <div className="mt-5 h-72">
            {loading ? (
              <div className="skeleton h-full w-full" />
            ) : data.porPrograma.length === 0 ? (
              <div className="grid h-full place-items-center text-sm text-slate-500">
                Aún no hay postulantes registrados para graficar.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.porPrograma} layout="vertical" margin={{ top: 4, right: 32, left: 10, bottom: 4 }}>
                  <defs>
                    <linearGradient id="cyanIrisBar" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#06B6D4" />
                      <stop offset="100%" stopColor="#8B5CF6" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B', fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                  <YAxis
                    type="category"
                    dataKey="programa"
                    width={145}
                    tickFormatter={abreviar}
                    tick={{ fontSize: 12, fill: '#0F172A', fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(6,182,212,0.06)' }} />
                  <Bar dataKey="total" fill="url(#cyanIrisBar)" radius={[0, 10, 10, 0]} barSize={24}>
                    <LabelList dataKey="total" position="right" style={{ fill: '#0F172A', fontSize: 12, fontWeight: 700, fontFamily: 'JetBrains Mono' }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.article>

        <motion.article
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className="panel flex flex-col justify-between p-6 xl:col-span-5"
        >
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="kicker">Control de calidad</p>
                <h2 className="mt-1 font-display text-xl font-bold text-ink">Distribución por estado</h2>
              </div>
              <span className="rounded-xl bg-ink px-3 py-1.5 font-mono text-xs font-bold text-cyanx-light num">
                {data.total} total
              </span>
            </div>

            <div className="mt-6 space-y-5">
              {estadosOrdenados.map((item) => (
                <div key={item.estado} className="rounded-2xl border border-line bg-surface/60 p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 font-bold text-ink">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                      {item.nombre}
                    </span>
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-lg font-bold text-ink num">{item.total}</span>
                      <span className="font-mono text-xs text-slate-500 num">({item.porcentaje}%)</span>
                    </div>
                  </div>
                  <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.porcentaje}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="mt-5 text-xs text-slate-500">
            Revisa y valida las fichas en estado <strong className="text-cyanx-dark">Registrada</strong> desde el módulo de Postulantes.
          </p>
        </motion.article>
      </div>

      <motion.article
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.22 }}
        className="panel overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <div>
            <p className="kicker">Actividad reciente</p>
            <h2 className="mt-0.5 font-display text-lg font-bold text-ink">Últimos postulantes matriculados</h2>
          </div>
          <Link to="/admin/inscripciones" className="btn-outline !py-2 text-xs">
            Ver listado completo <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-12" />)}
          </div>
        ) : data.recientes.length === 0 ? (
          <EmptyState
            title="Aún no hay matrículas registradas"
            message="Los nuevos postulantes aparecerán aquí automáticamente."
          />
        ) : (
          <div className="grid divide-y divide-line md:grid-cols-1">
            {data.recientes.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center gap-4 px-6 py-3.5 transition hover:bg-surface/80">
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl font-display text-xs font-bold ${avatarTone(r.dni)}`}>
                  {iniciales(r.nombres, r.apellidos)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink">{r.apellidos}, {r.nombres}</p>
                  <p className="truncate text-xs text-slate-500">{r.programa}</p>
                </div>
                <span className="hidden rounded-lg bg-surface px-2.5 py-1 font-mono text-xs font-semibold text-slate-600 sm:inline-block num">
                  DNI {r.dni}
                </span>
                <span className="hidden font-mono text-xs text-slate-400 md:inline-block num">{r.fecha}</span>
                <StatusBadge value={r.estado} />
              </div>
            ))}
          </div>
        )}
      </motion.article>
    </div>
  );
}

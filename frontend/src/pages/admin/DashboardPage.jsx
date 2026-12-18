import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity, ArrowDownRight, ArrowUpRight, CalendarDays, ClipboardCheck, GraduationCap,
  Layers3, Megaphone, Route, Users,
} from 'lucide-react';
import {
  Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { toast } from 'sonner';
import EmptyState from '../../components/common/EmptyState';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { errorMessage } from '../../services/apiClient';
import { resumen } from '../../services/adminInscripcionService';
import { avatarTone, iniciales } from '../../utils/format';
import { ESTADO_LABEL } from '../../utils/labels';

const VACIO = {
  total: 0, inscritosHoy: 0, programasActivos: 0, convocatoriaVigente: null,
  porPrograma: [], porEstado: [], recientes: [],
};

const COLORES_ESTADO = { REGISTRADA: '#B9783D', VERIFICADA: '#52756A', ANULADA: '#A99B8D' };

function abreviar(nombre = '') {
  return nombre.length > 19 ? nombre.slice(0, 17) + '…' : nombre;
}

function TooltipAcademico({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="rounded-xl border border-[#DCE2E8] bg-[#FFFFFF] px-3 py-2 text-xs shadow-lift">
      <p className="font-bold text-[#14243A]">{label || item.payload.nombre}</p>
      <p className="mt-1 font-mono text-[#B9783D] num">{item.value} postulante(s)</p>
    </div>
  );
}

function SectionHeading({ overline, title, detail, action }) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="admin-kicker">{overline}</p>
        <h2 className="admin-section-title mt-1">{title}</h2>
        {detail ? <p className="mt-1 text-xs text-[#718096]">{detail}</p> : null}
      </div>
      {action}
    </div>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState(VACIO);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    resumen()
      .then(setData)
      .catch((error) => toast.error(errorMessage(error, 'No se pudo cargar el resumen académico.')))
      .finally(() => setLoading(false));
  }, []);

  const dona = data.porEstado.map((item) => ({
    ...item,
    nombre: ESTADO_LABEL[item.estado] || item.estado,
  }));

  const verificados = data.porEstado.find((item) => item.estado === 'VERIFICADA')?.total || 0;
  const pendientes = data.porEstado.find((item) => item.estado === 'REGISTRADA')?.total || 0;

  return (
    <div className="space-y-7">
      <section className="admin-banner atlas-dashboard-cover">
        <div className="relative z-[1] flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-[10px] font-extrabold uppercase tracking-[.21em] text-[#D99A5D]">ATLAS CNA · CENTRO DE OPERACIONES</p>
            <h1 className="mt-3 font-display text-[35px] font-semibold leading-[1.08] tracking-tight text-[#FFFFFF] sm:text-[44px]">
              Cada expediente<br className="hidden sm:block"/> abre una nueva ruta.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/65">
              Una vista de control para revisar postulantes, organizar la oferta formativa y mantener en orden cada etapa del proceso.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link to="/admin/inscripciones" className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#B9783D] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#D46B4E]">
                <ClipboardCheck size={16}/> Explorar expedientes <ArrowUpRight size={14}/>
              </Link>
              <Link to="/admin/programas" className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/20 bg-white/[.06] px-4 py-2.5 text-xs font-bold text-white/85 transition hover:bg-white/10">
                <Layers3 size={16}/> Oferta formativa
              </Link>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="atlas-dashboard-orbit hidden sm:flex"><span>COORDENADAS</span><strong>26</strong><small>OPERACIÓN / CNA</small></div>
            <div className="min-w-[210px] rounded-2xl border border-white/12 bg-white/[.075] px-4 py-4 backdrop-blur">
              <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[.15em] text-[#D99A5D]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D99A5D]"/> Convocatoria actual
              </div>
              <p className="mt-2 font-display text-xl font-semibold text-white">{data.convocatoriaVigente || 'Sin convocatoria'}</p>
              <p className="mt-1 text-[11px] text-white/55">{data.convocatoriaVigente ? 'Recepción de fichas habilitada' : 'No hay un periodo activo'}</p>
            </div>
          </div>
        </div>
      </section>

      <section>
        <SectionHeading
          overline="Indicadores"
          title="Vista rápida"
          detail="Datos consolidados de las inscripciones registradas en el sistema."
          action={<span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[.12em] text-[#8C7E73]"><Activity size={13} className="text-[#52756A]"/> Datos del sistema</span>}
        />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Postulantes registrados" value={data.total} hint="En todas las convocatorias" icon={Users} tone="navy" loading={loading}/>
          <StatCard label="Fichas recibidas hoy" value={data.inscritosHoy} hint="Registros del día · hora de Lima" icon={CalendarDays} tone="gold" delay={.05} loading={loading}/>
          <StatCard label="Programas disponibles" value={data.programasActivos} hint="Publicados en el formulario" icon={GraduationCap} tone="royal" delay={.1} loading={loading}/>
          <StatCard label="Convocatoria vigente" value={data.convocatoriaVigente || 'No activa'} hint={data.convocatoriaVigente ? 'Periodo de inscripción abierto' : 'Requiere configuración'} icon={Megaphone} tone="emerald" delay={.15} loading={loading} mono={false}/>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.45fr_1fr]">
        <motion.article initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:.1}} className="chart-panel">
          <SectionHeading overline="Distribución" title="Postulantes por programa" detail="Comparación de fichas registradas por alternativa formativa."/>
          <div className="h-[285px]">
            {loading ? <div className="skeleton h-full w-full"/> : data.porPrograma.length === 0 ? (
              <p className="grid h-full place-items-center text-sm text-[#718096]">Aún no hay registros para comparar.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.porPrograma} margin={{top:8,right:8,left:-20,bottom:4}}>
                  <defs>
                    <linearGradient id="barClay" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#D99A5D"/>
                      <stop offset="100%" stopColor="#A94F3B"/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 5" stroke="#E2E8EE" vertical={false}/>
                  <XAxis dataKey="programa" tickFormatter={abreviar} tick={{fontSize:10,fill:'#718096'}} interval={0} angle={-12} height={55} textAnchor="end" axisLine={false} tickLine={false}/>
                  <YAxis allowDecimals={false} tick={{fontSize:10,fill:'#9B8E83',fontFamily:'Space Mono'}} axisLine={false} tickLine={false}/>
                  <Tooltip content={<TooltipAcademico/>} cursor={{fill:'rgba(196,93,67,.055)'}}/>
                  <Bar dataKey="total" fill="url(#barClay)" radius={[7,7,2,2]} maxBarSize={48}/>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.article>

        <motion.article initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:.16}} className="chart-panel">
          <SectionHeading overline="Estado administrativo" title="Situación de las fichas" detail="Registros agrupados por estado de inscripción."/>
          <div className="relative h-[190px]">
            {loading ? <div className="skeleton h-full w-full"/> : data.total === 0 ? (
              <p className="grid h-full place-items-center text-sm text-[#718096]">No hay información para mostrar.</p>
            ) : (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={dona} dataKey="total" nameKey="nombre" innerRadius={58} outerRadius={82} paddingAngle={4} stroke="none">
                      {dona.map((item)=><Cell key={item.estado} fill={COLORES_ESTADO[item.estado]||'#A99B8D'}/>)}
                    </Pie>
                    <Tooltip content={<TooltipAcademico/>}/>
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
                  <div>
                    <p className="font-mono text-[27px] font-bold text-[#14243A] num">{data.total}</p>
                    <p className="text-[10px] font-bold uppercase tracking-[.13em] text-[#9A8D82]">fichas</p>
                  </div>
                </div>
              </>
            )}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {dona.map((item)=>(
              <div key={item.estado} className="rounded-xl border border-[#EEE4D9] bg-[#F3F5F7] px-3 py-2.5">
                <p className="flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-wide text-[#887B71]">
                  <span className="h-2 w-2 rounded-full" style={{backgroundColor:COLORES_ESTADO[item.estado]}}/>{item.nombre}
                </p>
                <p className="mt-1 font-mono text-lg font-bold text-[#14243A] num">{item.total}</p>
              </div>
            ))}
          </div>
        </motion.article>
      </section>

      <section>
        <SectionHeading overline="Actividad reciente" title="Últimas fichas recibidas" detail="Los cinco registros más recientes ingresados al sistema."
          action={<Link to="/admin/inscripciones" className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#B9783D] hover:underline">Ir al registro <ArrowUpRight size={15}/></Link>}
        />
        <div className="admin-card overflow-hidden">
          {loading ? (
            <div className="space-y-3 p-5">{Array.from({length:3}).map((_,i)=><div key={i} className="skeleton h-12"/>)}</div>
          ) : data.recientes.length === 0 ? (
            <EmptyState title="Todavía no hay postulantes" message="Las fichas se mostrarán en esta sección cuando se registre la primera inscripción."/>
          ) : (
            <ul className="divide-y divide-[#E9EEF2]">
              {data.recientes.map((item,index)=>(
                <li key={item.id} className="flex items-center gap-3 px-4 py-4 transition hover:bg-[#F4F7F9] sm:px-5">
                  <span className="w-6 shrink-0 font-mono text-[10px] text-[#B1A499] num">0{index+1}</span>
                  <span className={'admin-avatar grid h-10 w-10 shrink-0 place-items-center rounded-xl font-display text-sm font-semibold '+avatarTone(item.dni)}>
                    {iniciales(item.nombres,item.apellidos)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[#14243A]">{item.apellidos}, {item.nombres}</p>
                    <p className="mt-0.5 truncate text-xs text-[#718096]">{item.programa}</p>
                  </div>
                  <span className="hidden font-mono text-[10px] text-[#978A80] sm:block num">{item.fecha}</span>
                  <StatusBadge value={item.estado}/>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <Link to="/admin/inscripciones" className="group flex items-center gap-3 rounded-2xl border border-[#DCE2E8] bg-[#FFFFFF] p-4 transition hover:-translate-y-0.5 hover:border-[#D8B7A4]">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#F3E7D8] text-[#B9783D]"><ClipboardCheck size={21}/></span>
          <span className="min-w-0 flex-1"><span className="block text-sm font-bold text-[#14243A]">Revisión de postulantes</span><span className="mt-0.5 block text-xs text-[#94877D]">{pendientes} fichas aún por verificar</span></span>
          <ArrowUpRight size={17} className="text-[#B9783D] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"/>
        </Link>
        <Link to="/admin/inscripciones" className="group flex items-center gap-3 rounded-2xl border border-[#DCE2E8] bg-[#FFFFFF] p-4 transition hover:-translate-y-0.5 hover:border-[#CCD2B9]">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#EBEFE4] text-[#68764E]"><ShieldCheck size={21}/></span>
          <span className="min-w-0 flex-1"><span className="block text-sm font-bold text-[#14243A]">Inscripciones verificadas</span><span className="mt-0.5 block text-xs text-[#94877D]">{verificados} fichas confirmadas</span></span>
          <ArrowUpRight size={17} className="text-[#68764E] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"/>
        </Link>
      </section>
    </div>
  );
}

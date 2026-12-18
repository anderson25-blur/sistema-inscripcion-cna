import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Award,
  Ban,
  ChevronLeft,
  ChevronRight,
  Eye,
  FilterX,
  Loader2,
  Pencil,
  Search,
  Trash2,
  UserRound,
} from 'lucide-react';
import { toast } from 'sonner';
import ConfirmModal from '../../components/common/ConfirmModal';
import Drawer from '../../components/common/Drawer';
import EmptyState from '../../components/common/EmptyState';
import { ExcelIcon, PdfIcon } from '../../components/common/Icons';
import Modal from '../../components/common/Modal';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import Tooltip from '../../components/common/Tooltip';
import { permissionsFor } from '../../config/rolePermissions';
import { useAuth } from '../../context/AuthContext';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { errorMessage } from '../../services/apiClient';
import * as api from '../../services/adminInscripcionService';
import { mensajeCelular } from '../../utils/celular';
import { cn } from '../../utils/cn';
import { avatarTone, iniciales } from '../../utils/format';

const PAGE_SIZE = 10;
const VACIO = { nombres: '', apellidos: '', colegio: '', celular: '', programaId: '', estado: 'REGISTRADA' };
const TABS_ESTADO = [
  { key: '', label: 'Todas' },
  { key: 'REGISTRADA', label: 'Registradas' },
  { key: 'VERIFICADA', label: 'Verificadas' },
  { key: 'ANULADA', label: 'Anuladas' },
];
const COLUMNAS = [
  { key: 'apellidos', label: 'Postulante', sortable: true },
  { key: 'dni', label: 'DNI', sortable: true },
  { key: 'programa', label: 'Carrera' },
  { key: 'estado', label: 'Estado', sortable: true },
  { key: 'fecha', label: 'Registro', sortable: true },
];

export default function InscripcionesPage() {
  const { user } = useAuth();
  const permisos = permissionsFor(user?.rol);
  const [q, setQ] = useState('');
  const [estado, setEstado] = useState('');
  const [programaId, setProgramaId] = useState('');
  const [convocatoriaId, setConvocatoriaId] = useState('');
  const [sortBy, setSortBy] = useState('fecha');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [programas, setProgramas] = useState([]);
  const [convocatorias, setConvocatorias] = useState([]);
  const [detalle, setDetalle] = useState(null);
  const [editar, setEditar] = useState(null);
  const [form, setForm] = useState(VACIO);
  const [confirmar, setConfirmar] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [exportando, setExportando] = useState(null);
  const busqueda = useDebouncedValue(q.trim(), 300);

  const filtros = useMemo(() => ({
    q: busqueda || undefined,
    estado: estado || undefined,
    programaId: programaId || undefined,
    convocatoriaId: convocatoriaId || undefined,
  }), [busqueda, estado, programaId, convocatoriaId]);

  const hayFiltros = Boolean(q || estado || programaId || convocatoriaId);

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      setData(await api.listar({ ...filtros, sortBy, sortDir, page, size: PAGE_SIZE }));
    } catch (error) {
      toast.error(errorMessage(error, 'No se pudieron cargar los postulantes.'));
    } finally {
      setLoading(false);
    }
  }, [filtros, sortBy, sortDir, page]);

  useEffect(() => {
    api.catalogoProgramas().then(setProgramas).catch(() => {});
    api.catalogoConvocatorias().then(setConvocatorias).catch(() => {});
  }, []);

  useEffect(() => { setPage(0); }, [filtros]);
  useEffect(() => { cargar(); }, [cargar]);

  function limpiar() {
    setQ('');
    setEstado('');
    setProgramaId('');
    setConvocatoriaId('');
  }

  function ordenar(key) {
    if (sortBy === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(key);
      setSortDir(key === 'fecha' ? 'desc' : 'asc');
    }
  }

  function abrirEdicion(item) {
    setDetalle(null);
    setEditar(item);
    setForm({
      nombres: item.nombres,
      apellidos: item.apellidos,
      colegio: item.colegio,
      celular: item.celular,
      programaId: String(item.programaId),
      estado: item.estado === 'ANULADA' ? 'REGISTRADA' : item.estado,
    });
  }

  async function guardar(event) {
    event.preventDefault();
    const errorCelular = mensajeCelular(form.celular);
    if (errorCelular) {
      toast.error(errorCelular);
      return;
    }
    setOcupado(true);
    try {
      await api.actualizar(editar.id, { ...form, programaId: Number(form.programaId) });
      toast.success(`Ficha ${editar.codigo} actualizada.`);
      setEditar(null);
      cargar();
    } catch (error) {
      toast.error(errorMessage(error, 'No se pudo actualizar la ficha.'));
    } finally {
      setOcupado(false);
    }
  }

  async function ejecutarConfirmacion() {
    if (!confirmar) return;
    setOcupado(true);
    try {
      if (confirmar.tipo === 'anular') {
        await api.anular(confirmar.item.id);
        toast.success(`Ficha ${confirmar.item.codigo} anulada.`);
      } else {
        await api.eliminar(confirmar.item.id);
        toast.success(`Ficha ${confirmar.item.codigo} eliminada.`);
      }
      setConfirmar(null);
      setDetalle(null);
      cargar();
    } catch (error) {
      toast.error(errorMessage(error, 'No se pudo completar la operación.'));
    } finally {
      setOcupado(false);
    }
  }

  async function descargar(formato) {
    setExportando(formato);
    try {
      await api.exportar({ formato, ...filtros });
      toast.success(formato === 'pdf' ? 'Reporte PDF generado.' : 'Reporte Excel generado.');
    } catch (error) {
      toast.error(errorMessage(error, 'No se pudo exportar el reporte.'));
    } finally {
      setExportando(null);
    }
  }

  const total = data?.totalElements ?? 0;
  const desde = total === 0 ? 0 : page * PAGE_SIZE + 1;
  const hasta = Math.min(total, (page + 1) * PAGE_SIZE);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Padrón de postulantes"
        title="Gestión de Inscripciones"
        description="Filtra por estado, programa o convocatoria. Los reportes exportados respetan los filtros activos."
        actions={permisos.canExport ? (
          <>
            <button
              type="button"
              className="btn bg-emerald-600 text-white hover:bg-emerald-700 focus-visible:ring-emerald-200"
              onClick={() => descargar('xlsx')}
              disabled={Boolean(exportando)}
            >
              {exportando === 'xlsx' ? <Loader2 size={17} className="animate-spin" /> : <ExcelIcon size={18} />} Exportar Excel
            </button>
            <button
              type="button"
              className="btn-iris"
              onClick={() => descargar('pdf')}
              disabled={Boolean(exportando)}
            >
              {exportando === 'pdf' ? <Loader2 size={17} className="animate-spin" /> : <PdfIcon size={18} />} Exportar PDF
            </button>
          </>
        ) : null}
      />

      <div className="panel space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3.5">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filtrar por estado">
            {TABS_ESTADO.map((tab) => {
              const active = estado === tab.key;
              return (
                <button
                  key={tab.key || 'all'}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setEstado(tab.key)}
                  className={cn(
                    'rounded-xl px-3.5 py-1.5 text-xs font-bold transition',
                    active ? 'bg-ink text-cyanx-light shadow-sm' : 'bg-surface text-slate-600 hover:bg-slate-200/70 hover:text-ink',
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          {hayFiltros ? (
            <button type="button" className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyanx-dark hover:underline" onClick={limpiar}>
              <FilterX size={14} /> Restablecer filtros
            </button>
          ) : null}
        </div>

        <div className="grid gap-3 md:grid-cols-[minmax(0,2fr)_repeat(2,minmax(0,1fr))]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              className="tech-input !py-2.5"
              placeholder="Buscar por DNI, nombres o apellidos…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Buscar inscripciones"
            />
            {q !== busqueda && q ? <Loader2 size={15} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-cyanx" /> : null}
          </div>
          <select className="tech-select" value={programaId} onChange={(e) => setProgramaId(e.target.value)} aria-label="Programa">
            <option value="">Todas las carreras</option>
            {programas.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </select>
          <select className="tech-select" value={convocatoriaId} onChange={(e) => setConvocatoriaId(e.target.value)} aria-label="Convocatoria">
            <option value="">Todas las convocatorias</option>
            {convocatorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </div>
      </div>

      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-line bg-ink text-[11px] uppercase tracking-wider text-slate-300">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Código</th>
                {COLUMNAS.map((col) => (
                  <th key={col.key} className="px-4 py-3.5 font-semibold">
                    {col.sortable ? (
                      <button type="button" onClick={() => ordenar(col.key)} className={cn('inline-flex items-center gap-1 uppercase hover:text-cyanx-light', sortBy === col.key && 'text-cyanx-light')}>
                        {col.label}
                        {sortBy === col.key ? (sortDir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />) : null}
                      </button>
                    ) : col.label}
                  </th>
                ))}
                <th className="px-5 py-3.5 text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line bg-white">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-5 py-3.5"><div className="skeleton h-4 w-20" /></td>
                    <td className="px-4 py-3.5"><div className="flex items-center gap-3"><div className="skeleton h-9 w-9 rounded-xl" /><div className="skeleton h-4 w-40" /></div></td>
                    <td className="px-4 py-3.5"><div className="skeleton h-4 w-20" /></td>
                    <td className="px-4 py-3.5"><div className="skeleton h-4 w-36" /></td>
                    <td className="px-4 py-3.5"><div className="skeleton h-6 w-20 rounded-full" /></td>
                    <td className="px-4 py-3.5"><div className="skeleton h-4 w-28" /></td>
                    <td className="px-5 py-3.5"><div className="skeleton ml-auto h-8 w-24" /></td>
                  </tr>
                ))
              ) : data?.content?.length ? data.content.map((item) => (
                <tr key={item.id} className="transition hover:bg-surface/80">
                  <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs font-bold text-cyanx-dark num">{item.codigo}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-xl font-display text-xs font-bold', avatarTone(item.dni))}>
                        {iniciales(item.nombres, item.apellidos)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-ink">{item.apellidos}</p>
                        <p className="truncate text-xs text-slate-500">{item.nombres}</p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-slate-700 num">{item.dni}</td>
                  <td className="max-w-[180px] truncate px-4 py-3.5 text-slate-600 xl:max-w-[240px]" title={item.programa}>{item.programa}</td>
                  <td className="px-4 py-3.5"><StatusBadge value={item.estado} /></td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-slate-500 num">{item.fecha}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex justify-end gap-1">
                      <Tooltip label="Inspeccionar ficha">
                        <button type="button" className="icon-action hover:!bg-cyanx-pale hover:!text-cyanx-dark" aria-label="Ver detalle" onClick={() => setDetalle(item)}>
                          <Eye size={17} />
                        </button>
                      </Tooltip>
                      {permisos.canEdit && item.estado !== 'ANULADA' ? (
                        <Tooltip label="Editar ficha">
                          <button type="button" className="icon-action hover:!bg-iris-pale hover:!text-iris-dark" aria-label="Editar" onClick={() => abrirEdicion(item)}>
                            <Pencil size={16} />
                          </button>
                        </Tooltip>
                      ) : null}
                      {permisos.canAnular && item.estado !== 'ANULADA' ? (
                        <Tooltip label="Anular">
                          <button type="button" className="icon-action hover:!bg-amber-50 hover:!text-amber-600" aria-label="Anular" onClick={() => setConfirmar({ tipo: 'anular', item })}>
                            <Ban size={16} />
                          </button>
                        </Tooltip>
                      ) : null}
                      {permisos.canDelete ? (
                        <Tooltip label="Eliminar">
                          <button type="button" className="icon-action hover:!bg-rose-50 hover:!text-rose-600" aria-label="Eliminar" onClick={() => setConfirmar({ tipo: 'eliminar', item })}>
                            <Trash2 size={16} />
                          </button>
                        </Tooltip>
                      ) : null}
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={7}>
                    <EmptyState
                      title={hayFiltros ? 'Sin coincidencias' : 'Aún no hay inscripciones'}
                      message={hayFiltros ? 'Prueba ajustando los filtros activos.' : 'Cuando los postulantes se matriculen, aparecerán aquí.'}
                      action={hayFiltros ? <button type="button" className="btn-outline" onClick={limpiar}><FilterX size={16} /> Limpiar filtros</button> : null}
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-2 border-t border-line bg-surface/60 px-5 py-3.5 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span className="num">
            Mostrando <strong className="font-mono text-ink">{desde}–{hasta}</strong> de <strong className="font-mono text-ink">{total}</strong> registro(s)
          </span>
          <div className="flex items-center gap-2">
            <button type="button" className="btn-outline !px-2.5 !py-2" disabled={page <= 0 || loading} onClick={() => setPage((p) => p - 1)} aria-label="Página anterior">
              <ChevronLeft size={16} />
            </button>
            <span className="font-mono text-xs font-semibold text-ink num">{data?.totalPages ? page + 1 : 0} / {data?.totalPages ?? 0}</span>
            <button type="button" className="btn-outline !px-2.5 !py-2" disabled={!data || page + 1 >= data.totalPages || loading} onClick={() => setPage((p) => p + 1)} aria-label="Página siguiente">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      <Drawer
        open={Boolean(detalle)}
        onClose={() => setDetalle(null)}
        title={detalle ? `Ficha ${detalle.codigo}` : ''}
        subtitle={detalle ? `Registrada el ${detalle.fecha}` : ''}
        icon={UserRound}
        footer={detalle ? (
          <>
            {detalle.estado !== 'ANULADA' ? (
              <Link to={`/admin/certificados?id=${detalle.id}`} className="btn-outline text-cyanx-dark hover:bg-cyanx-pale/60">
                <Award size={15} /> Certificado QR
              </Link>
            ) : null}
            {permisos.canAnular && detalle.estado !== 'ANULADA' ? (
              <button type="button" className="btn-outline text-amber-700 hover:bg-amber-50" onClick={() => setConfirmar({ tipo: 'anular', item: detalle })}>
                <Ban size={15} /> Anular
              </button>
            ) : null}
            {permisos.canEdit && detalle.estado !== 'ANULADA' ? (
              <button type="button" className="btn-cyan" onClick={() => abrirEdicion(detalle)}>
                <Pencil size={15} /> Editar datos
              </button>
            ) : null}
          </>
        ) : null}
      >
        {detalle ? (
          <div className="space-y-6">
            <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4">
              <span className={cn('grid h-14 w-14 shrink-0 place-items-center rounded-2xl font-display text-lg font-bold', avatarTone(detalle.dni))}>
                {iniciales(detalle.nombres, detalle.apellidos)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-bold text-ink">{detalle.apellidos}, {detalle.nombres}</p>
                <p className="font-mono text-sm text-slate-500 num">DNI {detalle.dni}</p>
              </div>
              <StatusBadge value={detalle.estado} />
            </div>

            <dl className="grid gap-3">
              <Dato label="Programa de estudio" value={detalle.programa} />
              <Dato label="Convocatoria" value={detalle.convocatoria} />
              <Dato label="Celular (WhatsApp)" value={`+51 ${detalle.celular}`} mono />
              <Dato label="Colegio de procedencia" value={detalle.colegio} />
            </dl>
          </div>
        ) : null}
      </Drawer>

      <Modal
        open={Boolean(editar)}
        onClose={() => !ocupado && setEditar(null)}
        title={editar ? `Editar ficha ${editar.codigo}` : ''}
        subtitle={editar ? `DNI ${editar.dni} · documento inmutable` : ''}
        icon={Pencil}
        size="lg"
      >
        <form onSubmit={guardar} className="grid gap-4 sm:grid-cols-2">
          <label><span className="tech-label">Nombres</span><input className="tech-select" value={form.nombres} onChange={(e) => setForm({ ...form, nombres: e.target.value })} required maxLength={120} /></label>
          <label><span className="tech-label">Apellidos</span><input className="tech-select" value={form.apellidos} onChange={(e) => setForm({ ...form, apellidos: e.target.value })} required maxLength={120} /></label>
          <label className="sm:col-span-2"><span className="tech-label">Colegio de procedencia</span><input className="tech-select" value={form.colegio} onChange={(e) => setForm({ ...form, colegio: e.target.value })} required maxLength={180} /></label>
          <label>
            <span className="tech-label">Celular</span>
            <input className="tech-select font-mono num" inputMode="numeric" maxLength={9} value={form.celular} onChange={(e) => setForm({ ...form, celular: e.target.value.replace(/\D/g, '').slice(0, 9) })} required aria-invalid={Boolean(mensajeCelular(form.celular) && form.celular.length === 9)} />
            {form.celular.length === 9 && mensajeCelular(form.celular) ? (
              <span className="mt-1 block text-xs font-medium text-rose-600">{mensajeCelular(form.celular)}</span>
            ) : null}
          </label>
          <label>
            <span className="tech-label">Estado</span>
            <select className="tech-select" value={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.value })}>
              <option value="REGISTRADA">Registrada</option>
              <option value="VERIFICADA">Verificada</option>
            </select>
          </label>
          <label className="sm:col-span-2">
            <span className="tech-label">Programa de estudio</span>
            <select className="tech-select" value={form.programaId} onChange={(e) => setForm({ ...form, programaId: e.target.value })} required>
              {programas.filter((p) => p.estado || String(p.id) === form.programaId).map((p) => (
                <option key={p.id} value={p.id}>{p.nombre}</option>
              ))}
            </select>
          </label>
          <div className="flex justify-end gap-2 border-t border-line pt-4 sm:col-span-2">
            <button type="button" className="btn-outline" onClick={() => setEditar(null)} disabled={ocupado}>Cancelar</button>
            <button className="btn-cyan" disabled={ocupado}>
              {ocupado ? <Loader2 size={16} className="animate-spin" /> : null}
              {ocupado ? 'Guardando…' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(confirmar)}
        danger={confirmar?.tipo === 'eliminar'}
        loading={ocupado}
        title={confirmar?.tipo === 'eliminar' ? 'Eliminar inscripción' : 'Anular inscripción'}
        message={confirmar?.tipo === 'eliminar'
          ? `Se eliminará permanentemente la ficha ${confirmar?.item.codigo} de ${confirmar?.item.apellidos}, ${confirmar?.item.nombres}.`
          : `La ficha ${confirmar?.item.codigo} pasará a estado Anulada y ya no podrá modificarse.`}
        confirmLabel={confirmar?.tipo === 'eliminar' ? 'Eliminar' : 'Anular'}
        onClose={() => setConfirmar(null)}
        onConfirm={ejecutarConfirmacion}
      />
    </div>
  );
}

function Dato({ label, value, mono = false }) {
  return (
    <div className="rounded-xl border border-line bg-surface px-4 py-3">
      <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{label}</dt>
      <dd className={cn('mt-1 text-sm font-semibold text-ink', mono && 'font-mono num')}>{value}</dd>
    </div>
  );
}

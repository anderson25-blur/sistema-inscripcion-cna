import { motion } from 'framer-motion';
import { CalendarRange, Clock3, Loader2, Megaphone, Pencil, Plus, Trash2 } from 'lucide-react';
import ConfirmModal from '../../components/common/ConfirmModal';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import Switch from '../../components/common/Switch';
import Tooltip from '../../components/common/Tooltip';
import { useCrudResource } from '../../hooks/useCrudResource';
import * as api from '../../services/convocatoriaService';
import { cn } from '../../utils/cn';
import { fechaCorta } from '../../utils/format';

const VACIO = { nombre: '', fechaInicio: '', fechaFin: '', estado: 'ACTIVA' };
const ENTIDAD = { singular: 'Convocatoria', plural: 'convocatorias' };
const toPayload = (f) => ({ nombre: f.nombre, fechaInicio: f.fechaInicio, fechaFin: f.fechaFin, estado: f.estado });

function duracion(inicio, fin) {
  if (!inicio || !fin) return null;
  const dias = Math.round((new Date(fin) - new Date(inicio)) / 86400000) + 1;
  return dias > 0 ? `${dias} días` : null;
}

export default function ConvocatoriasPage() {
  const crud = useCrudResource(api, { entidad: ENTIDAD, toPayload });
  const { form, setForm } = crud;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Calendario institucional"
        title="Convocatorias de Admisión"
        description="Solo una convocatoria puede permanecer activa a la vez; al activar una nueva, las anteriores se cierran automáticamente."
        actions={
          <button type="button" className="btn-cyan" onClick={() => setForm({ ...VACIO })}>
            <Plus size={16} /> Nueva convocatoria
          </button>
        }
      />

      {crud.loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="panel p-6">
              <div className="skeleton h-6 w-1/2" />
              <div className="skeleton mt-3 h-4 w-2/3" />
            </div>
          ))}
        </div>
      ) : crud.items.length === 0 ? (
        <div className="panel">
          <EmptyState title="Sin convocatorias" message="Crea la primera convocatoria para habilitar las inscripciones." />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {crud.items.map((item, idx) => {
            const activa = item.estado === 'ACTIVA';
            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className={cn(
                  'panel relative overflow-hidden p-6 transition hover:shadow-elevated',
                  activa && 'border-cyanx/50 ring-2 ring-cyanx/15',
                )}
              >
                {activa ? <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyanx to-iris" /> : null}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <span className={cn('grid h-12 w-12 shrink-0 place-items-center rounded-2xl', activa ? 'bg-ink text-cyanx-light' : 'bg-slate-100 text-slate-400')}>
                      <Megaphone size={21} />
                    </span>
                    <div>
                      <h2 className="font-display text-lg font-bold text-ink">{item.nombre}</h2>
                      <div className="mt-1 flex items-center gap-2">
                        <StatusBadge value={item.estado} />
                        {duracion(item.fechaInicio, item.fechaFin) ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 num">
                            <Clock3 size={12} /> {duracion(item.fechaInicio, item.fechaFin)}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <Tooltip label="Editar">
                      <button type="button" className="icon-action hover:!bg-cyanx-pale hover:!text-cyanx-dark" aria-label="Editar" onClick={() => setForm({ ...item })}>
                        <Pencil size={16} />
                      </button>
                    </Tooltip>
                    <Tooltip label="Eliminar">
                      <button type="button" className="icon-action hover:!bg-rose-50 hover:!text-rose-600" aria-label="Eliminar" onClick={() => crud.setBorrar(item)}>
                        <Trash2 size={16} />
                      </button>
                    </Tooltip>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-xs">
                  <div>
                    <p className="font-semibold uppercase tracking-wider text-slate-400">Inicio</p>
                    <p className="mt-0.5 flex items-center gap-1.5 font-mono font-bold text-ink num">
                      <CalendarRange size={13} className="text-cyanx-dark" /> {fechaCorta(item.fechaInicio)}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold uppercase tracking-wider text-slate-400">Cierre</p>
                    <p className="mt-0.5 flex items-center gap-1.5 font-mono font-bold text-ink num">
                      <CalendarRange size={13} className="text-iris" /> {fechaCorta(item.fechaFin)}
                    </p>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(form)}
        onClose={() => !crud.ocupado && setForm(null)}
        title={form?.id ? 'Editar convocatoria' : 'Nueva convocatoria'}
        subtitle="Define el rango de fechas en que el portal recibe matrículas."
        icon={Megaphone}
      >
        {form ? (
          <form onSubmit={crud.guardar} className="space-y-4">
            <label className="block">
              <span className="tech-label">Nombre</span>
              <input className="tech-select" placeholder="CNA 2026-II" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required maxLength={120} />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label>
                <span className="tech-label">Fecha de inicio</span>
                <input type="date" className="tech-select font-mono num" value={form.fechaInicio} onChange={(e) => setForm({ ...form, fechaInicio: e.target.value })} required />
              </label>
              <label>
                <span className="tech-label">Fecha de fin</span>
                <input type="date" className="tech-select font-mono num" min={form.fechaInicio || undefined} value={form.fechaFin} onChange={(e) => setForm({ ...form, fechaFin: e.target.value })} required />
              </label>
            </div>
            {duracion(form.fechaInicio, form.fechaFin) ? (
              <p className="text-xs text-slate-500">Duración total: <span className="font-mono font-semibold text-ink num">{duracion(form.fechaInicio, form.fechaFin)}</span></p>
            ) : null}
            <Switch
              checked={form.estado === 'ACTIVA'}
              onChange={(v) => setForm({ ...form, estado: v ? 'ACTIVA' : 'CERRADA' })}
              label="Convocatoria activa"
              description="Al activarla se cerrarán automáticamente las demás."
            />
            <div className="flex justify-end gap-2 border-t border-line pt-4">
              <button type="button" className="btn-outline" onClick={() => setForm(null)} disabled={crud.ocupado}>Cancelar</button>
              <button className="btn-cyan" disabled={crud.ocupado}>{crud.ocupado ? <Loader2 size={16} className="animate-spin" /> : null} Guardar</button>
            </div>
          </form>
        ) : null}
      </Modal>

      <ConfirmModal
        open={Boolean(crud.borrar)}
        danger
        loading={crud.ocupado}
        title="Eliminar convocatoria"
        message={`Se intentará eliminar «${crud.borrar?.nombre}». Si ya tiene inscripciones asociadas, ciérrala en lugar de eliminarla.`}
        confirmLabel="Eliminar"
        onClose={() => crud.setBorrar(null)}
        onConfirm={crud.eliminar}
      />
    </div>
  );
}

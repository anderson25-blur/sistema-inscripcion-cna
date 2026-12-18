import { motion } from 'framer-motion';
import { GraduationCap, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import ConfirmModal from '../../components/common/ConfirmModal';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import Switch from '../../components/common/Switch';
import Tooltip from '../../components/common/Tooltip';
import { useCrudResource } from '../../hooks/useCrudResource';
import * as api from '../../services/programaService';

const VACIO = { nombre: '', descripcion: '', estado: true };
const ENTIDAD = { singular: 'Programa', plural: 'programas' };
const toPayload = (f) => ({ nombre: f.nombre, descripcion: f.descripcion, estado: f.estado });

export default function ProgramasPage() {
  const crud = useCrudResource(api, { entidad: ENTIDAD, toPayload });
  const { form, setForm } = crud;
  const activos = crud.items.filter((p) => p.estado).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catálogo académico"
        title="Carreras y Programas"
        description={`${activos} de ${crud.items.length} carreras habilitadas actualmente en el portal de matrícula.`}
        actions={
          <button type="button" className="btn-cyan" onClick={() => setForm({ ...VACIO })}>
            <Plus size={16} /> Nueva carrera
          </button>
        }
      />

      {crud.loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="panel p-6">
              <div className="skeleton h-11 w-11 rounded-2xl" />
              <div className="skeleton mt-4 h-5 w-3/4" />
              <div className="skeleton mt-3 h-14 w-full" />
            </div>
          ))}
        </div>
      ) : crud.items.length === 0 ? (
        <div className="panel">
          <EmptyState title="Sin programas registrados" message="Agrega la primera carrera técnica del instituto." />
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {crud.items.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="panel flex flex-col justify-between p-6 transition hover:-translate-y-0.5 hover:border-cyanx/40 hover:shadow-elevated"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className={`grid h-11 w-11 place-items-center rounded-2xl ${item.estado ? 'bg-ink text-cyanx-light' : 'bg-slate-100 text-slate-400'}`}>
                    <GraduationCap size={21} />
                  </span>
                  <StatusBadge value={item.estado} />
                </div>
                <h2 className="mt-4 font-display text-lg font-bold text-ink">{item.nombre}</h2>
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">
                  {item.descripcion || 'Sin descripción registrada.'}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
                <button
                  type="button"
                  onClick={() => crud.toggleEstado(item, { estado: !item.estado })}
                  aria-label={item.estado ? 'Desactivar programa' : 'Activar programa'}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-ink"
                >
                  <span className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${item.estado ? 'justify-end bg-cyanx' : 'justify-start bg-slate-300'}`}>
                    <span className="h-5 w-5 rounded-full bg-white shadow" />
                  </span>
                  {item.estado ? 'Visible' : 'Oculto'}
                </button>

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
            </motion.article>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(form)}
        onClose={() => !crud.ocupado && setForm(null)}
        title={form?.id ? 'Editar carrera' : 'Nueva carrera'}
        subtitle="Las carreras activas aparecen disponibles para matrícula en línea."
        icon={GraduationCap}
      >
        {form ? (
          <form onSubmit={crud.guardar} className="space-y-4">
            <label className="block">
              <span className="tech-label">Nombre de la carrera</span>
              <input className="tech-select" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required maxLength={120} />
            </label>
            <label className="block">
              <span className="tech-label">Descripción</span>
              <textarea className="tech-select min-h-24 resize-y" value={form.descripcion || ''} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} maxLength={400} />
              <span className="mt-1 block text-right font-mono text-[11px] text-slate-400 num">{(form.descripcion || '').length}/400</span>
            </label>
            <Switch checked={form.estado} onChange={(v) => setForm({ ...form, estado: v })} label="Disponible para matrícula" description={<StatusBadge value={form.estado} />} />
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
        title="Eliminar programa"
        message={`Se intentará eliminar «${crud.borrar?.nombre}». Si ya cuenta con postulantes, desactívalo en lugar de eliminarlo.`}
        confirmLabel="Eliminar"
        onClose={() => crud.setBorrar(null)}
        onConfirm={crud.eliminar}
      />
    </div>
  );
}

import { cn } from '../../utils/cn';
import { ESTADO_LABEL } from '../../utils/labels';

const STYLES = {
  REGISTRADA: { box: 'bg-cyanx-pale text-cyanx-dark ring-cyanx/30', dot: 'bg-cyanx' },
  VERIFICADA: { box: 'bg-iris-pale text-iris-dark ring-iris/30', dot: 'bg-iris' },
  ANULADA: { box: 'bg-rose-50 text-rose-700 ring-rose-200', dot: 'bg-rose-500' },
  ACTIVA: { box: 'bg-emerald-50 text-emerald-700 ring-emerald-200', dot: 'bg-emerald-500' },
  CERRADA: { box: 'bg-slate-100 text-slate-600 ring-slate-200', dot: 'bg-slate-400' },
  true: { box: 'bg-emerald-50 text-emerald-700 ring-emerald-200', dot: 'bg-emerald-500' },
  false: { box: 'bg-slate-100 text-slate-600 ring-slate-200', dot: 'bg-slate-400' },
};

export default function StatusBadge({ value, className }) {
  const key = String(value);
  const label = typeof value === 'boolean'
    ? (value ? 'Activo' : 'Inactivo')
    : (ESTADO_LABEL[key] || key);
  const style = STYLES[key] || STYLES.CERRADA;
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset', style.box, className)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', style.dot)} />
      {label}
    </span>
  );
}

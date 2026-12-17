import { cn } from '../../utils/cn';
import { ESTADO_LABEL } from '../../utils/labels';

const STYLES = {
  REGISTRADA: { box: 'bg-[#E8F1EE] text-[#1D6265] ring-[#CDE0D8]', dot: 'bg-[#287C83]' },
  VERIFICADA: { box: 'bg-[#EDF5EE] text-[#356B4B] ring-[#D2E4D4]', dot: 'bg-[#4C956C]' },
  ANULADA: { box: 'bg-[#F9EEEE] text-[#9B4141] ring-[#EFD0D0]', dot: 'bg-[#B85C5C]' },
  PENDIENTE: { box: 'bg-amber-50 text-amber-800 ring-amber-200', dot: 'bg-amber-500' },
  EN_CURSO: { box: 'bg-[#EAF2F6] text-[#2A5B72] ring-[#CDDEE6]', dot: 'bg-[#3C7D9C]' },
  CULMINADO: { box: 'bg-emerald-50 text-emerald-800 ring-emerald-200', dot: 'bg-emerald-500' },
  ACTIVA: { box: 'bg-emerald-50 text-emerald-800 ring-emerald-200', dot: 'bg-emerald-500' },
  CERRADA: { box: 'bg-slate-100 text-slate-600 ring-slate-200', dot: 'bg-slate-400' },
  true: { box: 'bg-emerald-50 text-emerald-800 ring-emerald-200', dot: 'bg-emerald-500' },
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

import { cn } from '../../utils/cn';
import { ESTADO_LABEL } from '../../utils/labels';

const STYLES = {
  REGISTRADA: { box: 'bg-[#F7E9E2] text-[#994F3B] ring-[#E8CABE]', dot: 'bg-[#C45D43]' },
  VERIFICADA: { box: 'bg-[#EDF1E6] text-[#536744] ring-[#D8E1CB]', dot: 'bg-[#77805B]' },
  ANULADA: { box: 'bg-[#F0EAE5] text-[#786B61] ring-[#DED4CA]', dot: 'bg-[#A99B8D]' },
  PENDIENTE: { box: 'bg-[#F8EEDF] text-[#8C6C36] ring-[#EADCB9]', dot: 'bg-[#C29A50]' },
  EN_CURSO: { box: 'bg-[#ECE8F0] text-[#685879] ring-[#D8CEE0]', dot: 'bg-[#88719A]' },
  CULMINADO: { box: 'bg-[#E8EFE7] text-[#4F6D50] ring-[#D0DFCF]', dot: 'bg-[#668A69]' },
  ACTIVA: { box: 'bg-[#EDF1E6] text-[#536744] ring-[#D8E1CB]', dot: 'bg-[#77805B]' },
  CERRADA: { box: 'bg-[#F0EAE5] text-[#786B61] ring-[#DED4CA]', dot: 'bg-[#A99B8D]' },
  true: { box: 'bg-[#EDF1E6] text-[#536744] ring-[#D8E1CB]', dot: 'bg-[#77805B]' },
  false: { box: 'bg-[#F0EAE5] text-[#786B61] ring-[#DED4CA]', dot: 'bg-[#A99B8D]' },
};

export default function StatusBadge({ value, className }) {
  const key = String(value);
  const label = typeof value === 'boolean' ? (value ? 'Activo' : 'Inactivo') : (ESTADO_LABEL[key] || key);
  const style = STYLES[key] || STYLES.CERRADA;
  return (
    <span className={cn('status-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold ring-1 ring-inset',style.box,className)}>
      <span className={cn('h-1.5 w-1.5 rounded-full',style.dot)}/>
      {label}
    </span>
  );
}

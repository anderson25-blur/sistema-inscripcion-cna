import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '../../utils/cn';

export default function Modal({
  open, onClose, title, subtitle, icon: Icon, size = 'md', children, footer, className, closable = true,
}) {
  useEffect(() => {
    if (!open || !closable) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, closable, onClose]);

  const widths = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-3xl' };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="no-print fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#0B1523]/70 p-4 backdrop-blur-md"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onMouseDown={closable ? onClose : undefined}
        >
          <motion.div
            role="dialog" aria-modal="true"
            aria-label={typeof title === 'string' ? title : undefined}
            className={cn('w-full overflow-hidden rounded-[22px] border border-[#DCE2E8] bg-[#FFFFFF] shadow-[0_34px_100px_-42px_rgba(33,25,30,.7)]', widths[size], className)}
            initial={{ opacity: 0, y: 24, scale: .97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: .985 }}
            transition={{ type: 'spring', stiffness: 360, damping: 31 }}
            onMouseDown={(event) => event.stopPropagation()}
          >
            {title ? (
              <div className="flex items-start gap-3 border-b border-[#DCE2E8] bg-[#F4EDE3] px-6 py-5">
                {Icon ? <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] bg-[#F3E7D8] text-[#B6553D]"><Icon size={19} /></span> : null}
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-[21px] font-semibold leading-tight text-[#14243A]">{title}</h3>
                  {subtitle ? <p className="mt-1 text-xs leading-5 text-[#897B70]">{subtitle}</p> : null}
                </div>
                {closable ? <button type="button" className="icon-btn -mr-2" onClick={onClose} aria-label="Cerrar"><X size={18} /></button> : null}
              </div>
            ) : null}
            <div className="px-6 py-6">{children}</div>
            {footer ? <div className="flex justify-end gap-2 border-t border-[#DCE2E8] bg-[#F4EDE3] px-6 py-4">{footer}</div> : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

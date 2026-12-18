import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

const TONES = {
  ink: { icon: 'bg-ink text-cyanx-light', accent: 'border-l-ink', badge: 'bg-slate-100 text-slate-700' },
  cyan: { icon: 'bg-cyanx-pale text-cyanx-dark', accent: 'border-l-cyanx', badge: 'bg-cyanx-pale text-cyanx-dark' },
  iris: { icon: 'bg-iris-pale text-iris-dark', accent: 'border-l-iris', badge: 'bg-iris-pale text-iris-dark' },
  indigo: { icon: 'bg-indigo-50 text-indigo-600', accent: 'border-l-indigo-600', badge: 'bg-indigo-50 text-indigo-700' },
};

export default function StatCard({ label, value, hint, icon: Icon, tone = 'cyan', delay = 0, loading = false, mono = true }) {
  const style = TONES[tone] || TONES.cyan;
  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className={cn('panel relative overflow-hidden border-l-4 p-5 transition hover:-translate-y-0.5 hover:shadow-elevated', style.accent)}
    >
      <div className="flex items-center justify-between gap-3">
        <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-2xl', style.icon)}>
          <Icon size={20} />
        </span>
        {hint ? (
          <span className={cn('rounded-full px-2.5 py-0.5 text-[11px] font-semibold', style.badge)}>
            {hint}
          </span>
        ) : null}
      </div>
      <div className="mt-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
        {loading ? (
          <div className="skeleton mt-2 h-8 w-24" />
        ) : (
          <p className={cn('mt-1 truncate font-bold text-ink', mono ? 'font-mono text-3xl num' : 'font-display text-xl leading-8')}>
            {value}
          </p>
        )}
      </div>
    </motion.article>
  );
}

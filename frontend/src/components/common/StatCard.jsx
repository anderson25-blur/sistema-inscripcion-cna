import { motion } from 'framer-motion';

const TONES = {
  navy: '#C45D43',
  royal: '#77805B',
  gold: '#B98561',
  emerald: '#668579',
};

export default function StatCard({ label, value, hint, icon: Icon, tone = 'navy', delay = 0, loading = false, mono = true }) {
  const accent = TONES[tone] || TONES.navy;
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      whileHover={{ y: -3 }}
      className="metric-card"
      style={{ '--metric-accent': accent }}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="max-w-[75%] text-[11px] font-extrabold uppercase tracking-[.11em] text-[#8A7D74]">{label}</p>
        <span className="metric-icon"><Icon size={19} strokeWidth={1.8} /></span>
      </div>
      {loading ? <div className="skeleton mt-4 h-9 w-24" /> : (
        <p className={'metric-number mt-3 truncate ' + (mono ? '' : 'font-display !text-[22px] !leading-8')}>{value}</p>
      )}
      {hint ? <p className="mt-2 text-xs leading-5 text-[#92857B]">{hint}</p> : null}
    </motion.article>
  );
}

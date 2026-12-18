import { Headphones, MapPin } from 'lucide-react';
import { WhatsAppIcon } from '../common/Icons';

const NUMERO_WHATSAPP = (import.meta.env.VITE_WHATSAPP_NUMERO || '').replace(/\D/g, '');
const DIRECCION = import.meta.env.VITE_DIRECCION_INSTITUTO || 'Secretaría académica del instituto';
const HORARIO = import.meta.env.VITE_HORARIO_ATENCION || 'Atención en horario de oficina';
const MENSAJE = 'Hola, tengo una consulta sobre la inscripción al Centro de Nivelación Académica (CNA).';

export default function CanalesAtencion({ dark = false }) {
  const enlaceWhatsApp = NUMERO_WHATSAPP
    ? `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(MENSAJE)}`
    : null;

  return (
    <section
      aria-labelledby="canales-titulo"
      className={dark
        ? 'rounded-2xl border border-white/10 bg-white/5 p-5 text-white backdrop-blur-md'
        : 'panel p-5 sm:p-6'}
    >
      <div className="flex items-start gap-3.5">
        <span className={dark
          ? 'grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cyanx/20 text-cyanx-light ring-1 ring-cyanx/30'
          : 'grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink text-cyanx-light'}
        >
          <Headphones size={19} />
        </span>
        <div className="min-w-0">
          <p id="canales-titulo" className={dark ? 'text-sm font-bold text-white' : 'text-sm font-bold text-ink'}>
            Mesa de ayuda al postulante
          </p>
          <p className={dark ? 'mt-0.5 text-xs text-slate-300' : 'mt-0.5 text-xs text-slate-500'}>
            {HORARIO}.
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {enlaceWhatsApp ? (
          <a
            href={enlaceWhatsApp}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-400"
          >
            <WhatsAppIcon size={17} />
            <span>Escribir por WhatsApp</span>
          </a>
        ) : (
          <div className={dark
            ? 'flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-medium text-slate-300'
            : 'flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-xs font-medium text-slate-500'}
          >
            <WhatsAppIcon size={17} />
            <span>WhatsApp institucional</span>
          </div>
        )}
        <div className={dark
          ? 'flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-medium text-slate-200'
          : 'flex items-center gap-2 rounded-xl bg-cyanx-pale px-4 py-2.5 text-xs font-semibold text-cyanx-dark'}
        >
          <MapPin size={16} className="shrink-0" />
          <span className="truncate">{DIRECCION}</span>
        </div>
      </div>
    </section>
  );
}

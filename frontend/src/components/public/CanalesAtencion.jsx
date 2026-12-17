import { Building2, MapPin } from 'lucide-react';
import { WhatsAppIcon } from '../common/Icons';

const NUMERO_WHATSAPP = (import.meta.env.VITE_WHATSAPP_NUMERO || '').replace(/\D/g, '');
const DIRECCION = import.meta.env.VITE_DIRECCION_INSTITUTO || 'Secretaría académica del instituto';
const HORARIO = import.meta.env.VITE_HORARIO_ATENCION || 'Atención en horario de oficina';
const MENSAJE = 'Hola, tengo una consulta sobre la inscripción al Centro de Nivelación Académica (CNA).';

export default function CanalesAtencion() {
  const enlaceWhatsApp = NUMERO_WHATSAPP
    ? `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(MENSAJE)}`
    : null;

  return (
    <section aria-labelledby="canales-titulo" className="card p-5 sm:p-6">
      <div className="flex items-start gap-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy text-gold-soft">
          <Building2 size={20} />
        </span>
        <div className="min-w-0">
          <p id="canales-titulo" className="text-sm font-bold text-navy">Canales de atención</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">{HORARIO}.</p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {enlaceWhatsApp ? (
          <a href={enlaceWhatsApp} target="_blank" rel="noopener noreferrer" className="canal canal-whatsapp">
            <WhatsAppIcon size={18} />
            <span>Escribir por WhatsApp</span>
          </a>
        ) : (
          <div className="canal canal-inactivo">
            <WhatsAppIcon size={18} />
            <span>WhatsApp no disponible</span>
          </div>
        )}
        <div className="canal canal-presencial">
          <MapPin size={18} />
          <span>{DIRECCION}</span>
        </div>
      </div>
    </section>
  );
}

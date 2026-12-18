import { ArrowUpRight, Building2, Clock3, MapPin, MessageCircle } from 'lucide-react';
import { WhatsAppIcon } from '../common/Icons';

const NUMERO_WHATSAPP = (import.meta.env.VITE_WHATSAPP_NUMERO || '').replace(new RegExp('[^0-9]', 'g'), '');
const DIRECCION = import.meta.env.VITE_DIRECCION_INSTITUTO || 'Secretaría académica del instituto';
const HORARIO = import.meta.env.VITE_HORARIO_ATENCION || 'Consulta el horario de atención en secretaría';
const MENSAJE = 'Hola, tengo una consulta sobre la inscripción al Centro de Nivelación Académica (CNA).';

export default function CanalesAtencion() {
  const enlaceWhatsApp = NUMERO_WHATSAPP
    ? `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(MENSAJE)}`
    : null;

  return (
    <section aria-labelledby="canales-titulo" className="contact-panel">
      <div className="contact-panel__heading">
        <span className="contact-panel__symbol"><Building2 size={21} strokeWidth={1.8} /></span>
        <div className="min-w-0">
          <span className="contact-panel__eyebrow">Estamos para orientarte</span>
          <h2 id="canales-titulo" className="contact-panel__title">Canales de atención</h2>
          <p className="contact-panel__description">Comunícate con la institución para resolver tus dudas sobre el proceso de inscripción.</p>
        </div>
      </div>

      <div className="contact-panel__details">
        <div className="contact-panel__detail">
          <span className="contact-panel__detail-icon"><Clock3 size={16} /></span>
          <span><strong>Horario de atención</strong><small>{HORARIO}</small></span>
        </div>
        <div className="contact-panel__detail">
          <span className="contact-panel__detail-icon"><MapPin size={16} /></span>
          <span><strong>Atención presencial</strong><small>{DIRECCION}</small></span>
        </div>
      </div>

      {enlaceWhatsApp ? (
        <a href={enlaceWhatsApp} target="_blank" rel="noopener noreferrer" className="contact-panel__action">
          <span className="contact-panel__action-icon"><WhatsAppIcon size={19} /></span>
          <span className="contact-panel__action-copy">
            <strong>Escribir por WhatsApp</strong>
            <small>Envía tu consulta al canal de atención</small>
          </span>
          <ArrowUpRight size={18} className="contact-panel__action-arrow" />
        </a>
      ) : (
        <div className="contact-panel__unavailable" role="note">
          <MessageCircle size={17} />
          <span>El canal de WhatsApp aún no está configurado. Puedes acercarte a secretaría.</span>
        </div>
      )}
    </section>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  Briefcase,
  Cpu,
  HeartPulse,
  HelpCircle,
  RotateCcw,
  Send,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { ROLE_LABELS } from '../../config/rolePermissions';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/cn';
import { fechaCorta } from '../../utils/format';

function normalizar(texto = '') {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}

const AREAS_VOCACIONALES = [
  { id: 'tech', label: '💻 Tecnología y Software', match: 'computaci', motivo: 'Ideal si te gustan la programación, redes, soporte técnico y sistemas digitales.' },
  { id: 'biz', label: '📊 Gestión y Finanzas', match: 'administra|contabil', motivo: 'Perfecto si te interesa liderar negocios, contabilidad, tributación o emprendimiento.' },
  { id: 'health', label: '🩺 Salud y Cuidado', match: 'enfermer', motivo: 'Orientado a quienes tienen vocación de servicio, salud pública y atención asistencial.' },
  { id: 'mech', label: '🔧 Mecánica y Motores', match: 'mec', motivo: 'Excelente si te apasiona el diagnóstico, mantenimiento y tecnología automotriz.' },
];

export default function AsistenteIA({
  mode = 'public',
  programas = [],
  convocatoria = null,
  etapa = null,
  form = null,
  onSelectPrograma = null,
  onGoToStep = null,
  externalOpenSignal = 0,
}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [pensando, setPensando] = useState(false);
  const [mensajes, setMensajes] = useState([]);
  const bottomRef = useRef(null);

  const bienvenida = useMemo(() => {
    if (mode === 'admin') {
      return {
        id: 'welcome-admin',
        autor: 'ia',
        texto: `¡Hola ${user?.usuario || 'equipo'}! Soy tu Copiloto IA administrativo. Puedo guiarte para emitir certificados con QR, revisar postulantes o exportar reportes.`,
        acciones: [
          { label: 'Ir a Certificados QR', to: '/admin/certificados' },
          { label: 'Ver Postulantes', to: '/admin/inscripciones' },
        ],
      };
    }
    if (etapa) {
      return {
        id: 'welcome-wizard',
        autor: 'ia',
        texto: `¡Hola! Estoy acompañándote en tu matrícula (Paso ${etapa} de 3). Pregúntame qué datos necesitas o qué carrera elegir.`,
        acciones: [
          { label: '¿Qué me falta completar?', intent: 'progreso' },
          { label: 'Ayúdame a elegir carrera', intent: 'orientador' },
        ],
      };
    }
    return {
      id: 'welcome-public',
      autor: 'ia',
      texto: '¡Hola! Soy el Asistente IA del CNA. Te ayudo a elegir tu carrera técnica, resolver dudas y completar tu inscripción paso a paso.',
      acciones: [
        { label: '¿Qué carrera me recomiendas?', intent: 'orientador' },
        { label: '¿Cómo me inscribo?', intent: 'pasos' },
      ],
    };
  }, [mode, user?.usuario, etapa]);

  useEffect(() => {
    if (mensajes.length === 0) {
      setMensajes([bienvenida]);
    }
  }, [bienvenida, mensajes.length]);

  useEffect(() => {
    if (externalOpenSignal > 0) {
      setOpen(true);
    }
  }, [externalOpenSignal]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensajes, pensando, open]);

  const sugerenciasRapidas = useMemo(() => {
    if (mode === 'admin') {
      return [
        { label: '¿Cómo genero un certificado QR?', intent: 'certificado_admin' },
        { label: '¿Cómo exporto a Excel/PDF?', intent: 'exportar_admin' },
        { label: '¿Qué permisos tiene mi rol?', intent: 'rol_admin' },
      ];
    }
    if (etapa) {
      return [
        { label: '¿Qué me falta?', intent: 'progreso' },
        { label: 'No aparece mi DNI / colegio', intent: 'dni_colegio' },
        { label: '¿Qué carrera elegir?', intent: 'orientador' },
      ];
    }
    return [
      { label: '¿Qué carrera elegir?', intent: 'orientador' },
      { label: 'Fechas y requisitos', intent: 'fechas' },
      { label: '¿Tiene costo?', intent: 'costo' },
    ];
  }, [mode, etapa]);

  function agregarRespuestaIA(construir) {
    setPensando(true);
    setTimeout(() => {
      setMensajes((prev) => [...prev, { id: `ia-${Date.now()}-${Math.random()}`, autor: 'ia', ...construir() }]);
      setPensando(false);
    }, 260);
  }

  function responderIntent(intent, textoOriginal = '') {
    if (mode === 'admin') {
      if (intent === 'certificado_admin' || /certific|qr|diploma|culmin/.test(textoOriginal)) {
        return {
          texto: 'Para emitir un Certificado de Culminación con código QR:\n1. Entra a "Certificados QR".\n2. Selecciona al estudiante de la lista.\n3. Personaliza las horas, mención y firmante.\n4. Haz clic en "Descargar Certificado PDF". El QR apunta automáticamente al verificador público en línea.',
          acciones: [
            { label: 'Abrir Estudio de Certificados', to: '/admin/certificados' },
            { label: 'Probar verificador público', to: '/verificar' },
          ],
        };
      }
      if (intent === 'exportar_admin' || /excel|pdf|reporte|filtr/.test(textoOriginal)) {
        return {
          texto: 'En "Postulantes" puedes usar las pestañas superiores (Todas, Registradas, Verificadas, Anuladas) y los filtros por carrera o convocatoria. Los botones "Exportar Excel" y "Exportar PDF" descargan exactamente los registros filtrados.',
          acciones: [{ label: 'Ir a Postulantes', to: '/admin/inscripciones' }],
        };
      }
      if (intent === 'rol_admin' || /rol|permiso|admin|operador|consulta/.test(textoOriginal)) {
        const rolLabel = ROLE_LABELS[user?.rol] || user?.rol;
        return {
          texto: `Tu sesión actual tiene el rol "${rolLabel}".\n• Administrador: acceso total (carreras, convocatorias, usuarios, certificados y eliminación).\n• Operador: edita, verifica, anula fichas y emite certificados.\n• Consulta: visualiza panel, exporta reportes y descarga certificados.`,
          acciones: [{ label: 'Ir al Resumen', to: '/admin/dashboard' }],
        };
      }
      return {
        texto: `Estás en "${pathname}". Puedo ayudarte a emitir certificados con QR, filtrar postulantes, gestionar carreras o revisar convocatorias.`,
        acciones: [
          { label: 'Certificados QR', to: '/admin/certificados' },
          { label: 'Postulantes', to: '/admin/inscripciones' },
        ],
      };
    }

    // Modo público
    if (intent === 'orientador' || /recomiend|carrera|elegir|cual|estudiar|vocacion/.test(textoOriginal)) {
      return {
        texto: '¡Con gusto te oriento! Selecciona el área que más te interesa para recomendarte la carrera ideal del CNA:',
        areas: AREAS_VOCACIONALES,
      };
    }

    if (intent === 'progreso' || /falta|paso actual|ayuda|completar/.test(textoOriginal)) {
      if (!form) {
        return {
          texto: 'Puedes iniciar tu ficha en 3 pasos sencillos: DNI (RENIEC), Colegio + WhatsApp, y elección de carrera.',
          acciones: [{ label: 'Ir a la ficha ahora', to: '/inscripcion' }],
        };
      }
      const faltantes = [];
      if (!/^\d{8}$/.test(form.dni)) faltantes.push('• Paso 1: Ingresa los 8 dígitos de tu DNI.');
      else if (!form.nombres.trim() || !form.apellidos.trim()) faltantes.push('• Paso 1: Completa tus nombres y apellidos.');
      if (form.colegio.trim().length < 3) faltantes.push('• Paso 2: Busca o escribe tu colegio de procedencia.');
      if (!/^9\d{8}$/.test(form.celular)) faltantes.push('• Paso 2: Ingresa un celular de 9 dígitos que inicie en 9.');
      if (!form.programaId) faltantes.push('• Paso 3: Elige una carrera técnica.');

      if (faltantes.length === 0) {
        return {
          texto: '¡Excelente! Tienes todos tus datos completos. Solo revisa el resumen en el Paso 3 y pulsa "Confirmar y matricularme".',
          acciones: onGoToStep ? [{ label: 'Ir al Paso 3', step: 3 }] : [],
        };
      }
      return {
        texto: `Estás en el Paso ${etapa}. Esto es lo que falta completar:\n${faltantes.join('\n')}`,
        acciones: onGoToStep
          ? [{ label: 'Paso 1 (DNI)', step: 1 }, { label: 'Paso 2 (Contacto)', step: 2 }, { label: 'Paso 3 (Carrera)', step: 3 }]
          : [],
      };
    }

    if (intent === 'dni_colegio' || /dni|reniec|colegio|whatsapp|celular|no aparece/.test(textoOriginal)) {
      return {
        texto: '• DNI / RENIEC: Al escribir 8 dígitos buscamos tus nombres automáticamente. Si RENIEC no responde, el campo se desbloquea para que los escribas manualmente.\n• Colegio: Escribe al menos 3 letras (ej. "JORGE"). Si no figura en la lista, escribe el nombre completo.\n• Celular: Debe tener 9 dígitos y empezar con 9.',
        acciones: onGoToStep ? [{ label: 'Ir al Paso 1', step: 1 }, { label: 'Ir al Paso 2', step: 2 }] : [{ label: 'Abrir ficha', to: '/inscripcion' }],
      };
    }

    if (intent === 'fechas' || /fecha|cuando|convocatoria|requisito|necesito/.test(textoOriginal)) {
      const infoConv = convocatoria
        ? `La convocatoria vigente es "${convocatoria.nombre}" (del ${fechaCorta(convocatoria.fechaInicio)} al ${fechaCorta(convocatoria.fechaFin)}).`
        : 'Consulta las fechas activas en el banner superior.';
      return {
        texto: `${infoConv}\nRequisitos únicos:\n1. DNI de 8 dígitos\n2. Celular con WhatsApp (+51)\n3. Nombre de tu colegio de procedencia`,
        acciones: [{ label: 'Iniciar matrícula', to: '/inscripcion' }],
      };
    }

    if (intent === 'costo' || /costo|precio|gratis|pago|cuanto/.test(textoOriginal)) {
      return {
        texto: 'La inscripción y matrícula en el Centro de Nivelación Académica (CNA) es 100% gratuita. No necesitas pagar nada ni crear contraseña.',
        acciones: [{ label: 'Matricularme gratis', to: '/inscripcion' }],
      };
    }

    if (intent === 'pasos' || /como|inscribo|matricul|funciona|certificado/.test(textoOriginal)) {
      return {
        texto: 'Es súper rápido:\n1️⃣ Digitas tu DNI y validamos tu identidad.\n2️⃣ Buscas tu colegio y pones tu WhatsApp.\n3️⃣ Eliges tu carrera y confirmas.\nAl enviar recibirás al instante la notificación de "¡Felicidades, estás inscrito y matriculado!".',
        acciones: [
          { label: 'Empezar ahora', to: '/inscripcion' },
          { label: 'Validar un certificado QR', to: '/verificar' },
        ],
      };
    }

    return {
      texto: 'Puedo ayudarte a elegir tu carrera ideal, verificar qué datos te faltan en la ficha o contarte los requisitos y fechas de convocatoria. ¿Qué deseas consultar?',
      acciones: [
        { label: 'Recomiéndame una carrera', intent: 'orientador' },
        { label: 'Ver pasos de matrícula', intent: 'pasos' },
      ],
    };
  }

  function seleccionarAreaVocacional(area) {
    setMensajes((prev) => [...prev, { id: `u-${Date.now()}`, autor: 'user', texto: area.label }]);
    const regex = new RegExp(area.match, 'i');
    const coincidencias = programas.filter((p) => regex.test(normalizar(p.nombre)));
    agregarRespuestaIA(() => {
      if (coincidencias.length === 0) {
        return {
          texto: `${area.motivo} Revisa todas las carreras activas en nuestro catálogo para elegir la que mejor se adapte a ti.`,
          acciones: [{ label: 'Ir al formulario de matrícula', to: '/inscripcion' }],
        };
      }
      return {
        texto: `${area.motivo}\n\nCarrera(s) recomendada(s): ${coincidencias.map((c) => `«${c.nombre}»`).join(' y ')}.`,
        acciones: coincidencias.map((c) => ({
          label: `Elegir ${c.nombre}`,
          programa: c,
        })),
      };
    });
  }

  function manejarAccion(accion) {
    if (accion.intent) {
      setMensajes((prev) => [...prev, { id: `u-${Date.now()}`, autor: 'user', texto: accion.label }]);
      agregarRespuestaIA(() => responderIntent(accion.intent, normalizar(accion.label)));
      return;
    }
    if (accion.programa) {
      if (onSelectPrograma) {
        onSelectPrograma(accion.programa);
        setOpen(false);
      } else {
        navigate(`/inscripcion?programa=${accion.programa.id}`);
        setOpen(false);
      }
      return;
    }
    if (accion.step && onGoToStep) {
      onGoToStep(accion.step);
      setOpen(false);
      return;
    }
    if (accion.to) {
      navigate(accion.to);
      setOpen(false);
    }
  }

  function enviarMensaje(event) {
    event.preventDefault();
    const limpio = input.trim();
    if (!limpio || pensando) return;
    setMensajes((prev) => [...prev, { id: `u-${Date.now()}`, autor: 'user', texto: limpio }]);
    setInput('');
    agregarRespuestaIA(() => responderIntent('', normalizar(limpio)));
  }

  function reiniciarChat() {
    setMensajes([bienvenida]);
  }

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <AnimatePresence>
        {open ? (
          <motion.section
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 340, damping: 28 }}
            aria-label="Asistente Virtual IA"
            className="mb-3 flex h-[500px] max-h-[78vh] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-elevated sm:w-[390px]"
          >
            <header className="hero-mesh flex items-center gap-3 px-4 py-3.5 text-white">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-cyanx to-iris text-white shadow-cyanGlow">
                <Bot size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="font-display text-sm font-bold">Asistente IA · CNA</p>
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                </div>
                <p className="truncate text-[11px] text-cyanx-light">
                  {mode === 'admin' ? 'Copiloto administrativo' : 'Guía didáctica de matrícula'}
                </p>
              </div>
              <button
                type="button"
                onClick={reiniciarChat}
                title="Reiniciar conversación"
                aria-label="Reiniciar conversación"
                className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Cerrar asistente"
                className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <X size={17} />
              </button>
            </header>

            <div className="flex-1 space-y-3 overflow-y-auto bg-surface/70 p-4 text-sm">
              {mensajes.map((m) => (
                <div key={m.id} className={cn('flex flex-col', m.autor === 'user' ? 'items-end' : 'items-start')}>
                  <div
                    className={cn(
                      'max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-5 shadow-sm',
                      m.autor === 'user'
                        ? 'rounded-br-sm bg-ink text-white'
                        : 'rounded-bl-sm border border-line bg-white text-slate-700',
                    )}
                  >
                    {m.texto}

                    {m.areas ? (
                      <div className="mt-2.5 grid gap-1.5">
                        {m.areas.map((area) => (
                          <button
                            key={area.id}
                            type="button"
                            onClick={() => seleccionarAreaVocacional(area)}
                            className="flex items-center justify-between rounded-xl border border-slate-200 bg-surface px-3 py-2 text-left text-xs font-semibold text-ink transition hover:border-cyanx hover:bg-cyanx-pale/60"
                          >
                            <span>{area.label}</span>
                            <ArrowRight size={13} className="text-cyanx-dark" />
                          </button>
                        ))}
                      </div>
                    ) : null}

                    {m.acciones?.length ? (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {m.acciones.map((acc) => (
                          <button
                            key={acc.label}
                            type="button"
                            onClick={() => manejarAccion(acc)}
                            className="inline-flex items-center gap-1 rounded-xl bg-cyanx-pale px-2.5 py-1.5 text-[11px] font-bold text-cyanx-dark ring-1 ring-cyanx/30 transition hover:bg-cyanx hover:text-white"
                          >
                            {acc.label} <ArrowRight size={12} />
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              ))}

              {pensando ? (
                <div className="flex items-start">
                  <span className="rounded-2xl rounded-bl-sm border border-line bg-white px-3.5 py-2 text-xs text-slate-400">
                    Analizando tu consulta…
                  </span>
                </div>
              ) : null}
              <div ref={bottomRef} />
            </div>

            <div className="border-t border-line bg-white px-3 pt-2.5 pb-3">
              <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1">
                {sugerenciasRapidas.map((sug) => (
                  <button
                    key={sug.label}
                    type="button"
                    onClick={() => manejarAccion({ label: sug.label, intent: sug.intent })}
                    className="shrink-0 rounded-full border border-slate-200 bg-surface px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-cyanx hover:text-cyanx-dark"
                  >
                    {sug.label}
                  </button>
                ))}
              </div>

              <form onSubmit={enviarMensaje} className="flex items-center gap-2">
                <input
                  className="w-full rounded-xl border border-slate-200 bg-surface px-3 py-2 text-xs text-ink outline-none transition placeholder:text-slate-400 focus:border-cyanx focus:bg-white"
                  placeholder="Escribe tu duda aquí…"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
                <button
                  type="submit"
                  aria-label="Enviar mensaje"
                  disabled={!input.trim() || pensando}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-r from-cyanx to-indigo-600 text-white shadow-cyanGlow transition hover:brightness-110 disabled:opacity-50"
                >
                  <Send size={15} />
                </button>
              </form>
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Abrir Asistente IA"
        className="flex items-center gap-2.5 rounded-2xl bg-ink px-4 py-3 text-sm font-bold text-white shadow-elevated ring-2 ring-cyanx/50 transition hover:ring-cyanx"
      >
        <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-cyanx to-iris text-white">
          {open ? <X size={17} /> : <Sparkles size={17} />}
        </span>
        <span className="text-left leading-tight">
          <span className="block text-xs font-bold text-white">Asistente IA</span>
          <span className="block text-[10px] font-medium text-cyanx-light">
            {open ? 'Cerrar guía' : '¿Te ayudo?'}
          </span>
        </span>
      </motion.button>
    </div>
  );
}

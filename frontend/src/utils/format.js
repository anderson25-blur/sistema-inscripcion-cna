export function iniciales(nombres = '', apellidos = '') {
  const a = nombres.trim().charAt(0);
  const b = apellidos.trim().charAt(0);
  return `${a}${b}`.toUpperCase() || '?';
}

export function fechaLarga(date = new Date()) {
  const texto = date.toLocaleDateString('es-PE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function fechaCorta(iso) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

const AVATAR_TONES = [
  'bg-cyanx-pale text-cyanx-dark ring-1 ring-cyanx/25',
  'bg-iris-pale text-iris-dark ring-1 ring-iris/25',
  'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-500/20',
  'bg-teal-50 text-teal-700 ring-1 ring-teal-500/20',
  'bg-slate-100 text-ink ring-1 ring-slate-300/60',
];

export function avatarTone(seed = '') {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) % 997;
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}

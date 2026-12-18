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
  'bg-[#F5E5DC] text-[#984B37]',
  'bg-[#EBEFE4] text-[#536643]',
  'bg-[#EDE7E0] text-[#6D625B]',
  'bg-[#F2E8D9] text-[#87653B]',
  'bg-[#ECE8F0] text-[#685879]',
 ];

export function avatarTone(seed = '') {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) % 997;
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}

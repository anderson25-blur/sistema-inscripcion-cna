// Video de presentación de cada programa.
// Pegue el enlace de YouTube tal cual (de un video o de una lista de reproducción).
// Déjelo vacío mientras no tenga video. Los nombres deben coincidir con los programas de la base de datos.
const VIDEOS_PROGRAMAS = {
  'Computación e Informática': 'https://youtu.be/ViG2dDvz0lo?si=GdnSU3ZbsBP2VIR8',
  'Administración de Empresas': 'https://youtu.be/ozyAJ_XcORA?si=XuKIGnriAHQ9XLQ8',
  'Enfermería Técnica': 'https://www.youtube.com/live/iiIgwJQ-vIM?si=P_c_fKpq0MUJ90mg',
  'Contabilidad': 'https://youtu.be/89hviyC05NQ?si=fvdazQapakTDmkCo',
  'Mecánica Automotriz': 'https://youtube.com/playlist?list=PL_wxPflrHc1iECghOLOjQj8qdqxsH-bCf&si=JwmjCy-HPDBOY9-M',
};

function normalizar(texto) {
  return (texto || '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}

/** Devuelve la URL de incrustación del video o de la lista, o '' si el programa no tiene video. */
export function urlVideoPara(nombrePrograma) {
  const objetivo = normalizar(nombrePrograma);
  const clave = Object.keys(VIDEOS_PROGRAMAS).find((k) => normalizar(k) === objetivo);
  if (!clave) return '';
  const valor = (VIDEOS_PROGRAMAS[clave] || '').trim();

  const video = valor.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/|[?&]v=)([A-Za-z0-9_-]{11})/);
  if (video) return `https://www.youtube-nocookie.com/embed/${video[1]}`;

  const lista = valor.match(/[?&]list=([A-Za-z0-9_-]+)/);
  if (lista) return `https://www.youtube-nocookie.com/embed/videoseries?list=${lista[1]}`;

  return '';
}

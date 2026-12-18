import apiClient from './apiClient';

export async function consultarDni(dni) {
  const { data } = await apiClient.get(`/api/public/identidad/${dni}`);
  return data;
}

export async function listarProgramas() {
  const { data } = await apiClient.get('/api/public/programas');
  return data;
}

export async function obtenerConvocatoria() {
  const { data } = await apiClient.get('/api/public/convocatoria');
  return data;
}

export async function registrar(payload) {
  const { data } = await apiClient.post('/api/public/inscripciones', payload);
  return data;
}

export async function buscarColegios(termino, { signal } = {}) {
  const { data } = await apiClient.get('/api/public/colegios', { params: { q: termino }, signal });
  return data;
}

export async function verificarCertificado(codigo) {
  const { data } = await apiClient.get(`/api/public/certificados/verificar/${encodeURIComponent(codigo)}`);
  return data;
}

import { useEffect, useId, useRef, useState } from 'react';
import { School } from 'lucide-react';
import { buscarColegios } from '../../services/publicInscripcionService';

const MIN_CARACTERES = 3;
const ESPERA_MS = 250;

export default function ColegioAutocomplete({ value, onChange }) {
  const [opciones, setOpciones] = useState([]);
  const [abierto, setAbierto] = useState(false);
  const [buscando, setBuscando] = useState(false);
  const [activo, setActivo] = useState(-1);
  const seleccionado = useRef(null);
  const contenedor = useRef(null);
  const listaId = useId();

  useEffect(() => {
    if (value === '') seleccionado.current = null;
    const termino = value.trim();
    if (termino.length < MIN_CARACTERES || termino === seleccionado.current) {
      setOpciones([]);
      setBuscando(false);
      return undefined;
    }
    const controlador = new AbortController();
    setBuscando(true);
    const timer = setTimeout(() => {
      buscarColegios(termino, { signal: controlador.signal })
        .then((data) => {
          setOpciones(data);
          setActivo(-1);
          setAbierto(true);
        })
        .catch(() => setOpciones([]))
        .finally(() => {
          if (!controlador.signal.aborted) setBuscando(false);
        });
    }, ESPERA_MS);
    return () => {
      clearTimeout(timer);
      controlador.abort();
    };
  }, [value]);

  useEffect(() => {
    function cerrarFuera(event) {
      if (contenedor.current && !contenedor.current.contains(event.target)) setAbierto(false);
    }
    document.addEventListener('mousedown', cerrarFuera);
    return () => document.removeEventListener('mousedown', cerrarFuera);
  }, []);

  function seleccionar(colegio) {
    seleccionado.current = colegio.nombre;
    onChange(colegio.nombre);
    setOpciones([]);
    setAbierto(false);
  }

  function manejarTecla(event) {
    if (!abierto || opciones.length === 0) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActivo((i) => (i + 1) % opciones.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActivo((i) => (i <= 0 ? opciones.length - 1 : i - 1));
    } else if (event.key === 'Enter' && activo >= 0) {
      event.preventDefault();
      seleccionar(opciones[activo]);
    } else if (event.key === 'Escape') {
      setAbierto(false);
    }
  }

  const sinCoincidencias = abierto && !buscando && opciones.length === 0 && value.trim().length >= MIN_CARACTERES;
  const mostrarLista = abierto && (buscando || opciones.length > 0);

  return (
    <div ref={contenedor} className="relative">
      <School className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
      <input
        className="field"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={mostrarLista}
        aria-controls={listaId}
        aria-activedescendant={activo >= 0 ? `${listaId}-${activo}` : undefined}
        placeholder="Escribe al menos 3 letras, ej. «jorge»"
        value={value}
        maxLength={180}
        required
        onChange={(event) => {
          seleccionado.current = null;
          onChange(event.target.value.toLocaleUpperCase('es-PE'));
          setAbierto(true);
        }}
        onFocus={() => setAbierto(true)}
        onKeyDown={manejarTecla}
      />
      {mostrarLista && (
        <ul id={listaId} role="listbox" className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
          {buscando && opciones.length === 0 && <li className="px-4 py-2.5 text-sm text-slate-500">Buscando…</li>}
          {opciones.map((colegio, i) => (
            <li
              key={colegio.id}
              id={`${listaId}-${i}`}
              role="option"
              aria-selected={i === activo}
              onMouseDown={(event) => {
                event.preventDefault();
                seleccionar(colegio);
              }}
              onMouseEnter={() => setActivo(i)}
              className={`cursor-pointer px-4 py-2.5 text-sm ${i === activo ? 'bg-slate-100 text-slate-900' : 'text-slate-700'}`}
            >
              <span className="block font-medium">{colegio.nombre}</span>
              {colegio.distrito && <span className="block text-xs text-slate-500">{colegio.distrito}</span>}
            </li>
          ))}
        </ul>
      )}
      {sinCoincidencias && (
        <p className="mt-1.5 text-xs text-slate-500">Sin coincidencias. Si tu colegio no aparece, escribe su nombre completo.</p>
      )}
    </div>
  );
}

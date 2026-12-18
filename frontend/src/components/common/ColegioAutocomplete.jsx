import { useEffect, useId, useRef, useState } from 'react';
import { AlertCircle, LoaderCircle, School, Search, Sparkles } from 'lucide-react';
import { buscarColegios } from '../../services/publicInscripcionService';

const MIN_CARACTERES = 3;
const ESPERA_MS = 250;

export default function ColegioAutocomplete({ value = '', onChange }) {
  const [opciones, setOpciones] = useState([]);
  const [abierto, setAbierto] = useState(false);
  const [buscando, setBuscando] = useState(false);
  const [errorBusqueda, setErrorBusqueda] = useState(false);
  const [activo, setActivo] = useState(-1);
  const seleccionado = useRef(null);
  const contenedor = useRef(null);
  const listaId = useId();
  const ayudaId = useId();

  useEffect(() => {
    const termino = (value || '').trim();
    if (!termino) seleccionado.current = null;

    if (termino.length < MIN_CARACTERES || termino === seleccionado.current) {
      setOpciones([]);
      setBuscando(false);
      setErrorBusqueda(false);
      setActivo(-1);
      return undefined;
    }

    const controlador = new AbortController();
    setBuscando(true);
    setErrorBusqueda(false);

    const timer = window.setTimeout(() => {
      buscarColegios(termino, { signal: controlador.signal })
        .then((data) => {
          if (controlador.signal.aborted) return;
          setOpciones(Array.isArray(data) ? data : []);
          setActivo(-1);
          setAbierto(true);
        })
        .catch(() => {
          if (controlador.signal.aborted) return;
          setOpciones([]);
          setErrorBusqueda(true);
          setAbierto(true);
        })
        .finally(() => {
          if (!controlador.signal.aborted) setBuscando(false);
        });
    }, ESPERA_MS);

    return () => {
      window.clearTimeout(timer);
      controlador.abort();
    };
  }, [value]);

  useEffect(() => {
    function cerrarFuera(event) {
      if (contenedor.current && !contenedor.current.contains(event.target)) setAbierto(false);
    }
    document.addEventListener('mousedown', cerrarFuera);
    document.addEventListener('touchstart', cerrarFuera);
    return () => {
      document.removeEventListener('mousedown', cerrarFuera);
      document.removeEventListener('touchstart', cerrarFuera);
    };
  }, []);

  function seleccionar(colegio) {
    seleccionado.current = colegio.nombre;
    onChange(colegio.nombre);
    setOpciones([]);
    setAbierto(false);
    setErrorBusqueda(false);
    setActivo(-1);
  }

  function manejarTecla(event) {
    if (event.key === 'Escape') {
      setAbierto(false);
      setActivo(-1);
      return;
    }
    if (event.key === 'ArrowDown' && opciones.length > 0) {
      event.preventDefault();
      setAbierto(true);
      setActivo((indice) => (indice + 1) % opciones.length);
    } else if (event.key === 'ArrowUp' && opciones.length > 0) {
      event.preventDefault();
      setAbierto(true);
      setActivo((indice) => (indice <= 0 ? opciones.length - 1 : indice - 1));
    } else if (event.key === 'Enter' && abierto && activo >= 0 && opciones[activo]) {
      event.preventDefault();
      seleccionar(opciones[activo]);
    }
  }

  const termino = (value || '').trim();
  const mostrarLista = abierto && (buscando || opciones.length > 0);
  const sinCoincidencias = abierto && !buscando && !errorBusqueda
    && opciones.length === 0 && termino.length >= MIN_CARACTERES
    && termino !== seleccionado.current;

  return (
    <div ref={contenedor} className="school-picker">
      <School className="school-picker__icon" size={18} aria-hidden="true" />
      <input
        className="field school-picker__input"
        role="combobox"
        type="text"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={mostrarLista}
        aria-controls={listaId}
        aria-activedescendant={activo >= 0 ? `${listaId}-${activo}` : undefined}
        aria-describedby={ayudaId}
        placeholder="Escribe al menos 3 letras del nombre del colegio"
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
        <ul id={listaId} role="listbox" className="school-picker__menu">
          {buscando && opciones.length === 0 && (
            <li className="school-picker__feedback" role="status">
              <LoaderCircle size={16} className="animate-spin" />
              Consultando el catálogo de instituciones…
            </li>
          )}
          {opciones.map((colegio, indice) => (
            <li key={colegio.id} role="presentation">
              <button
                type="button"
                id={`${listaId}-${indice}`}
                role="option"
                aria-selected={indice === activo}
                onClick={() => seleccionar(colegio)}
                onMouseEnter={() => setActivo(indice)}
                className={`school-picker__option ${indice === activo ? 'is-active' : ''}`}
              >
                <span className="school-picker__option-icon"><School size={16} /></span>
                <span className="school-picker__option-copy">
                  <span className="school-picker__option-name">{colegio.nombre}</span>
                  {colegio.distrito && <span className="school-picker__option-meta">{colegio.distrito}</span>}
                </span>
                {indice === activo && <Search size={15} className="school-picker__option-check" />}
              </button>
            </li>
          ))}
        </ul>
      )}

      {errorBusqueda && termino.length >= MIN_CARACTERES && (
        <p id={ayudaId} className="school-picker__hint school-picker__hint--error" role="status">
          <AlertCircle size={14} />
          No se pudo consultar el catálogo. Puedes escribir el nombre completo del colegio y continuar.
        </p>
      )}
      {sinCoincidencias && (
        <p id={ayudaId} className="school-picker__hint">
          <Sparkles size={14} />
          No encontramos coincidencias. Escribe el nombre oficial completo de tu institución.
        </p>
      )}
      {!errorBusqueda && !sinCoincidencias && (
        <p id={ayudaId} className="school-picker__helper">
          Escribe 3 o más caracteres para consultar las instituciones registradas.
        </p>
      )}
    </div>
  );
}

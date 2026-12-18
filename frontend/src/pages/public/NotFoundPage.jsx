import { ArrowLeft, Compass, Home, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import InstitutionalLogo from '../../components/common/InstitutionalLogo';

export default function NotFoundPage() {
  return (
    <main className="not-found-shell">
      <div className="not-found-shell__top">
        <Link to="/" className="not-found-brand" aria-label="Volver al portal CNA">
          <InstitutionalLogo className="h-11 w-11 rounded-xl bg-parchment p-1" />
          <span><strong>Centro de Nivelación Académica</strong><small>Portal institucional · CNA</small></span>
        </Link>
        <span className="not-found-status"><span /> Portal institucional</span>
      </div>

      <section className="not-found-content">
        <div className="not-found-content__copy">
          <span className="not-found-kicker"><Compass size={15} /> RUTA NO DISPONIBLE</span>
          <p className="not-found-code">404 <span>/</span> CNA</p>
          <h1>Esta página no está en el recorrido.</h1>
          <p className="not-found-description">
            La dirección que intentaste abrir no existe o cambió de ubicación. Regresa al portal y continúa desde las secciones disponibles.
          </p>
          <div className="not-found-actions">
            <Link to="/" className="btn-primary"><Home size={16} /> Ir al portal principal</Link>
            <button type="button" className="btn-ghost" onClick={() => window.history.back()}><ArrowLeft size={16} /> Volver atrás</button>
          </div>
          <p className="not-found-footnote"><Search size={13} /> Verifica que la dirección esté escrita correctamente.</p>
        </div>

        <div className="not-found-art" aria-hidden="true">
          <div className="not-found-art__orbit not-found-art__orbit--one" />
          <div className="not-found-art__orbit not-found-art__orbit--two" />
          <div className="not-found-art__arch">
            <div className="not-found-art__arch-inner" />
            <span className="not-found-art__tile not-found-art__tile--one" />
            <span className="not-found-art__tile not-found-art__tile--two" />
            <span className="not-found-art__tile not-found-art__tile--three" />
          </div>
          <span className="not-found-art__number">404</span>
          <span className="not-found-art__caption">SIGUE EXPLORANDO</span>
        </div>
      </section>

      <footer className="not-found-footer">
        <span>IESTP “Andrés Avelino Cáceres Dorregaray”</span>
        <span>Centro de Nivelación Académica · {new Date().getFullYear()}</span>
      </footer>
    </main>
  );
}

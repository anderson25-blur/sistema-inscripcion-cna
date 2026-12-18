import { Component } from 'react';
import { AlertTriangle, ArrowRight, RotateCw, ShieldCheck } from 'lucide-react';

export default class SystemErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Error de renderizado en el sistema CNA:', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <main className="system-error-shell">
        <section className="system-error-card" role="alert">
          <span className="system-error-symbol"><AlertTriangle size={25} /></span>
          <span className="system-error-kicker"><ShieldCheck size={14} /> ENTORNO CNA</span>
          <h1>No pudimos mostrar esta pantalla.</h1>
          <p>Se produjo un inconveniente al cargar la interfaz. Puedes volver a intentarlo o regresar al portal institucional.</p>
          <div className="system-error-actions">
            <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
              <RotateCw size={16} /> Reintentar
            </button>
            <a href="/" className="btn-ghost">Ir al portal <ArrowRight size={16} /></a>
          </div>
          <small>El sistema no muestra detalles técnicos ni información privada en esta pantalla.</small>
        </section>
      </main>
    );
  }
}

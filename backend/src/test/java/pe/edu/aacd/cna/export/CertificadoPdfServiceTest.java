package pe.edu.aacd.cna.export;

import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.LocalDate;

import org.junit.jupiter.api.Test;

import pe.edu.aacd.cna.entity.Inscripcion;
import pe.edu.aacd.cna.entity.enums.EstadoAcademico;
import pe.edu.aacd.cna.exception.BusinessRuleException;

class CertificadoPdfServiceTest {

    private final CertificadoPdfService service = new CertificadoPdfService();

    @Test
    void noEmiteCertificadoCuandoLaInscripcionEstaPendiente() {
        Inscripcion inscripcion = new Inscripcion();

        assertThrows(BusinessRuleException.class, () -> service.generar(inscripcion));
    }

    @Test
    void noEmiteCertificadoCuandoElProgramaSigueEnCurso() {
        Inscripcion inscripcion = new Inscripcion();
        inscripcion.setEstadoAcademico(EstadoAcademico.EN_CURSO);
        inscripcion.setFechaCulminacion(LocalDate.now());
        inscripcion.setCodigoCertificado("CNA-2026-000008");

        assertThrows(BusinessRuleException.class, () -> service.generar(inscripcion));
    }

    @Test
    void noEmiteCertificadoSiLaCulminacionNoTieneValidacionCompleta() {
        Inscripcion inscripcion = new Inscripcion();
        inscripcion.setEstadoAcademico(EstadoAcademico.CULMINADO);
        inscripcion.setCodigoCertificado("CNA-2026-000008");

        assertThrows(BusinessRuleException.class, () -> service.generar(inscripcion));
    }
}

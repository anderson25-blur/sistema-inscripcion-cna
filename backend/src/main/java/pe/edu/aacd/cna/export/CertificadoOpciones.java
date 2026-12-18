package pe.edu.aacd.cna.export;

import java.time.LocalDate;

public record CertificadoOpciones(
        String horas,
        String mencion,
        String firmante,
        String cargo,
        LocalDate fechaEmision,
        String urlVerificacion
) {
}

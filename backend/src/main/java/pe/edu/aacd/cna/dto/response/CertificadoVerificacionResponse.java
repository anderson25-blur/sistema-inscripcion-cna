package pe.edu.aacd.cna.dto.response;

public record CertificadoVerificacionResponse(
        boolean valido,
        String codigo,
        String nombreCompleto,
        String dniEnmascarado,
        String programa,
        String convocatoria,
        String estado,
        String fechaRegistro,
        String mensaje
) {
}

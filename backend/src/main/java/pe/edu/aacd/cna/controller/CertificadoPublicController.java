package pe.edu.aacd.cna.controller;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import pe.edu.aacd.cna.dto.response.CertificadoVerificacionResponse;
import pe.edu.aacd.cna.entity.Inscripcion;
import pe.edu.aacd.cna.entity.enums.EstadoInscripcion;
import pe.edu.aacd.cna.exception.ResourceNotFoundException;
import pe.edu.aacd.cna.mapper.InscripcionMapper;
import pe.edu.aacd.cna.repository.InscripcionRepository;

@RestController
@RequestMapping("/api/public/certificados")
public class CertificadoPublicController {

    private static final Pattern CODIGO_PATTERN = Pattern.compile("^(?:CNA-)?(\\d+)$", Pattern.CASE_INSENSITIVE);

    private final InscripcionRepository inscripcionRepository;
    private final InscripcionMapper inscripcionMapper;

    public CertificadoPublicController(
            InscripcionRepository inscripcionRepository,
            InscripcionMapper inscripcionMapper
    ) {
        this.inscripcionRepository = inscripcionRepository;
        this.inscripcionMapper = inscripcionMapper;
    }

    @GetMapping("/verificar/{codigo}")
    @Transactional(readOnly = true)
    public CertificadoVerificacionResponse verificar(@PathVariable String codigo) {
        Long id = parseId(codigo);
        Inscripcion inscripcion = inscripcionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No se encontró ningún certificado con el código " + codigo + "."));

        var dto = inscripcionMapper.toResponse(inscripcion);
        boolean anulada = inscripcion.getEstado() == EstadoInscripcion.ANULADA;
        String nombreCompleto = (dto.nombres() + " " + dto.apellidos()).trim();

        return new CertificadoVerificacionResponse(
                !anulada,
                dto.codigo(),
                nombreCompleto,
                enmascararDni(dto.dni()),
                dto.programa(),
                dto.convocatoria(),
                dto.estado(),
                dto.fecha(),
                anulada
                        ? "Este registro se encuentra ANULADO y no posee validez para certificación."
                        : "Certificado auténtico emitido por el IESTP «Andrés Avelino Cáceres Dorregaray» — CNA."
        );
    }

    private Long parseId(String codigo) {
        if (codigo == null) {
            throw new ResourceNotFoundException("Código de verificación inválido.");
        }
        Matcher matcher = CODIGO_PATTERN.matcher(codigo.trim());
        if (!matcher.matches()) {
            throw new ResourceNotFoundException("Código de verificación inválido.");
        }
        try {
            return Long.parseLong(matcher.group(1));
        } catch (NumberFormatException ex) {
            throw new ResourceNotFoundException("Código de verificación inválido.");
        }
    }

    private String enmascararDni(String dni) {
        if (dni == null || dni.length() < 4) {
            return "****";
        }
        return "••••" + dni.substring(dni.length() - 4);
    }
}

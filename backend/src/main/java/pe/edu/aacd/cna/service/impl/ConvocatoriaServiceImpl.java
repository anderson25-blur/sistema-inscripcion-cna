package pe.edu.aacd.cna.service.impl;

import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;

import java.util.List;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import pe.edu.aacd.cna.dto.request.ConvocatoriaRequest;
import pe.edu.aacd.cna.dto.response.ConvocatoriaResponse;
import pe.edu.aacd.cna.entity.Convocatoria;
import pe.edu.aacd.cna.entity.enums.EstadoConvocatoria;
import pe.edu.aacd.cna.exception.BusinessRuleException;
import pe.edu.aacd.cna.exception.ResourceNotFoundException;
import pe.edu.aacd.cna.mapper.ConvocatoriaMapper;
import pe.edu.aacd.cna.repository.ConvocatoriaRepository;
import pe.edu.aacd.cna.service.ConvocatoriaService;

@Service
public class ConvocatoriaServiceImpl implements ConvocatoriaService {

    private final ConvocatoriaRepository convocatoriaRepository;
    private final ConvocatoriaMapper convocatoriaMapper;

    public ConvocatoriaServiceImpl(ConvocatoriaRepository convocatoriaRepository, ConvocatoriaMapper convocatoriaMapper) {
        this.convocatoriaRepository = convocatoriaRepository;
        this.convocatoriaMapper = convocatoriaMapper;
    }

    @Override
    @PreAuthorize("hasAnyRole('ADMIN','OPERADOR','CONSULTA')")
    @Transactional(readOnly = true)
    public List<ConvocatoriaResponse> listarCatalogo() {
        return convocatoriaRepository.findAllByOrderByFechaInicioDesc().stream()
                .map(convocatoriaMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ConvocatoriaResponse obtenerActiva() {
        Convocatoria convocatoria = convocatoriaRepository
                .findFirstByEstadoAndFechaInicioLessThanEqualAndFechaFinGreaterThanEqualOrderByFechaInicioDesc(EstadoConvocatoria.ACTIVA, LocalDate.now(ZoneId.of("America/Lima")), LocalDate.now(ZoneId.of("America/Lima")))
                .orElseThrow(() -> new ResourceNotFoundException("No hay una convocatoria activa."));
        return convocatoriaMapper.toResponse(convocatoria);
    }

    @Override
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional(readOnly = true)
    public List<ConvocatoriaResponse> listar() {
        return convocatoriaRepository.findAllByOrderByFechaInicioDesc().stream()
                .map(convocatoriaMapper::toResponse)
                .toList();
    }

    @Override
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public ConvocatoriaResponse crear(ConvocatoriaRequest request) {
        validarFechas(request);
        Convocatoria convocatoria = new Convocatoria();
        aplicar(convocatoria, request);
        return convocatoriaMapper.toResponse(convocatoriaRepository.save(convocatoria));
    }

    @Override
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public ConvocatoriaResponse actualizar(Long id, ConvocatoriaRequest request) {
        validarFechas(request);
        Convocatoria convocatoria = buscar(id);
        aplicar(convocatoria, request);
        return convocatoriaMapper.toResponse(convocatoriaRepository.save(convocatoria));
    }

    @Override
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public void eliminar(Long id) {
        Convocatoria convocatoria = buscar(id);
        try {
            convocatoriaRepository.delete(convocatoria);
            convocatoriaRepository.flush();
        } catch (DataIntegrityViolationException ex) {
            throw new BusinessRuleException(
                    "No se puede eliminar la convocatoria porque tiene inscripciones asociadas. Puede cerrarla."
            );
        }
    }

    private void aplicar(Convocatoria convocatoria, ConvocatoriaRequest request) {
        validarSinSolapamiento(convocatoria, request);
        if (request.estado() == EstadoConvocatoria.ACTIVA) {
            LocalDate hoy = LocalDate.now(ZoneId.of("America/Lima"));
            convocatoriaRepository.findByEstado(EstadoConvocatoria.ACTIVA).stream()
                    .filter(otra -> convocatoria.getId() == null || !otra.getId().equals(convocatoria.getId()))
                    .filter(otra -> otra.getFechaFin().isBefore(hoy))
                    .forEach(otra -> otra.setEstado(EstadoConvocatoria.CERRADA));
        }
        convocatoria.setNombre(request.nombre().trim());
        convocatoria.setFechaInicio(request.fechaInicio());
        convocatoria.setFechaFin(request.fechaFin());
        convocatoria.setEstado(request.estado());
    }

    private void validarFechas(ConvocatoriaRequest request) {
        if (request.fechaFin().isBefore(request.fechaInicio())) {
            throw new BusinessRuleException("La fecha de fin no puede ser anterior a la fecha de inicio.");
        }
    }

    private void validarSinSolapamiento(Convocatoria convocatoria, ConvocatoriaRequest request) {
        DateTimeFormatter formato = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        convocatoriaRepository.findAll().stream()
                .filter(otra -> convocatoria.getId() == null || !otra.getId().equals(convocatoria.getId()))
                .filter(otra -> !request.fechaInicio().isAfter(otra.getFechaFin())
                        && !request.fechaFin().isBefore(otra.getFechaInicio()))
                .findFirst()
                .ifPresent(otra -> {
                    throw new BusinessRuleException("Las fechas se cruzan con la convocatoria \"" + otra.getNombre()
                            + "\" (del " + otra.getFechaInicio().format(formato) + " al "
                            + otra.getFechaFin().format(formato) + "). Elija fechas que no se superpongan.");
                });
    }

    private Convocatoria buscar(Long id) {
        return convocatoriaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Convocatoria no encontrada."));
    }
}

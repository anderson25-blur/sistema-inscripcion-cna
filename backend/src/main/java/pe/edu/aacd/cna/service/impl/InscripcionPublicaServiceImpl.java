package pe.edu.aacd.cna.service.impl;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import pe.edu.aacd.cna.dto.request.InscripcionPublicaRequest;
import pe.edu.aacd.cna.dto.response.InscripcionResponse;
import pe.edu.aacd.cna.entity.Convocatoria;
import pe.edu.aacd.cna.entity.Inscripcion;
import pe.edu.aacd.cna.entity.Postulante;
import pe.edu.aacd.cna.entity.ProgramaEstudio;
import pe.edu.aacd.cna.entity.enums.EstadoAcademico;
import pe.edu.aacd.cna.entity.enums.EstadoConvocatoria;
import pe.edu.aacd.cna.entity.enums.EstadoInscripcion;
import pe.edu.aacd.cna.exception.BusinessRuleException;
import pe.edu.aacd.cna.exception.DuplicateResourceException;
import pe.edu.aacd.cna.exception.ResourceNotFoundException;
import pe.edu.aacd.cna.mapper.InscripcionMapper;
import pe.edu.aacd.cna.repository.ConvocatoriaRepository;
import pe.edu.aacd.cna.repository.InscripcionRepository;
import pe.edu.aacd.cna.repository.PostulanteRepository;
import pe.edu.aacd.cna.repository.ProgramaEstudioRepository;
import pe.edu.aacd.cna.service.InscripcionPublicaService;
import pe.edu.aacd.cna.validation.CelularPeruano;

@Service
public class InscripcionPublicaServiceImpl implements InscripcionPublicaService {

    private static final ZoneId ZONA_HORARIA_INSTITUCIONAL = ZoneId.of("America/Lima");

    private final PostulanteRepository postulanteRepository;
    private final ProgramaEstudioRepository programaEstudioRepository;
    private final ConvocatoriaRepository convocatoriaRepository;
    private final InscripcionRepository inscripcionRepository;
    private final InscripcionMapper inscripcionMapper;

    public InscripcionPublicaServiceImpl(
            PostulanteRepository postulanteRepository,
            ProgramaEstudioRepository programaEstudioRepository,
            ConvocatoriaRepository convocatoriaRepository,
            InscripcionRepository inscripcionRepository,
            InscripcionMapper inscripcionMapper
    ) {
        this.postulanteRepository = postulanteRepository;
        this.programaEstudioRepository = programaEstudioRepository;
        this.convocatoriaRepository = convocatoriaRepository;
        this.inscripcionRepository = inscripcionRepository;
        this.inscripcionMapper = inscripcionMapper;
    }

    @Override
    @Transactional
    public InscripcionResponse registrar(InscripcionPublicaRequest request) {
        CelularPeruano.validar(request.celular());
        LocalDate hoy = LocalDate.now(ZONA_HORARIA_INSTITUCIONAL);
        Convocatoria convocatoria = convocatoriaRepository
                .findFirstByEstadoAndFechaInicioLessThanEqualAndFechaFinGreaterThanEqualOrderByFechaInicioDesc(EstadoConvocatoria.ACTIVA, hoy, hoy)
                .orElseThrow(() -> new BusinessRuleException("La matrícula no está abierta. Solo se puede matricular durante las fechas de una convocatoria activa."));
        if (hoy.isBefore(convocatoria.getFechaInicio()) || hoy.isAfter(convocatoria.getFechaFin())) {
            throw new BusinessRuleException("La convocatoria activa está fuera de su periodo de inscripción.");
        }
        ProgramaEstudio programa = programaEstudioRepository.findById(request.programaId())
                .orElseThrow(() -> new ResourceNotFoundException("El programa de estudio seleccionado no existe."));
        if (!programa.isEstado()) {
            throw new BusinessRuleException("El programa de estudio seleccionado no está disponible.");
        }

        Optional<Postulante> existente = postulanteRepository.findByDni(request.dni());
        if (existente.isPresent()
                && inscripcionRepository.existsByPostulanteIdAndConvocatoriaId(existente.get().getId(), convocatoria.getId())) {
            throw new DuplicateResourceException(
                    "Este DNI ya tiene una inscripción en la convocatoria " + convocatoria.getNombre() + "."
            );
        }

        Postulante postulante = existente.orElseGet(Postulante::new);
        postulante.setDni(request.dni());
        postulante.setNombres(request.nombres().trim());
        postulante.setApellidos(request.apellidos().trim());
        postulante.setColegio(request.colegio().trim());
        postulante.setCelular(request.celular());
        postulante = postulanteRepository.save(postulante);

        Inscripcion inscripcion = new Inscripcion();
        inscripcion.setFecha(LocalDateTime.now(ZONA_HORARIA_INSTITUCIONAL));
        inscripcion.setEstado(EstadoInscripcion.REGISTRADA);
        inscripcion.setEstadoAcademico(EstadoAcademico.PENDIENTE);
        inscripcion.setPostulante(postulante);
        inscripcion.setPrograma(programa);
        inscripcion.setConvocatoria(convocatoria);
        return inscripcionMapper.toResponse(inscripcionRepository.save(inscripcion));
    }
}

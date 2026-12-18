package pe.edu.aacd.cna.config;

import java.time.LocalDate;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import pe.edu.aacd.cna.entity.Convocatoria;
import pe.edu.aacd.cna.entity.ProgramaEstudio;
import pe.edu.aacd.cna.entity.enums.EstadoConvocatoria;
import pe.edu.aacd.cna.repository.ConvocatoriaRepository;
import pe.edu.aacd.cna.repository.ProgramaEstudioRepository;

/**
 * Inicializador opcional para entornos desechables o de desarrollo.
 * Se ejecuta únicamente con APP_INITIALIZATION_ENABLED=true.
 * No crea cuentas administrativas ni modifica datos por defecto.
 */
@Component
@ConditionalOnProperty(prefix = "app.initialization", name = "enabled", havingValue = "true")
public class DataInitializer implements CommandLineRunner {

    private static final Logger LOGGER = LoggerFactory.getLogger(DataInitializer.class);

    private final ProgramaEstudioRepository programaEstudioRepository;
    private final ConvocatoriaRepository convocatoriaRepository;

    public DataInitializer(
            ProgramaEstudioRepository programaEstudioRepository,
            ConvocatoriaRepository convocatoriaRepository
    ) {
        this.programaEstudioRepository = programaEstudioRepository;
        this.convocatoriaRepository = convocatoriaRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        sembrarProgramas();
        sembrarConvocatoria();
        LOGGER.info(
                "Inicialización explícita CNA completada: {} programas y {} convocatorias.",
                programaEstudioRepository.count(),
                convocatoriaRepository.count()
        );
    }

    private void sembrarProgramas() {
        crearPrograma(
                "Computación e Informática",
                "Formación tecnológica en desarrollo de software, redes y soporte de sistemas de información."
        );
        crearPrograma(
                "Administración de Empresas",
                "Gestión organizacional, emprendimiento y procesos administrativos para el sector productivo."
        );
        crearPrograma(
                "Enfermería Técnica",
                "Cuidado integral de la persona, promoción de la salud y apoyo asistencial en servicios de salud."
        );
        crearPrograma(
                "Contabilidad",
                "Registro contable, tributación y análisis financiero para organizaciones públicas y privadas."
        );
        crearPrograma(
                "Mecánica Automotriz",
                "Diagnóstico, mantenimiento y reparación de sistemas automotrices."
        );
    }

    private void crearPrograma(String nombre, String descripcion) {
        if (programaEstudioRepository.findByNombreIgnoreCase(nombre).isPresent()) return;
        ProgramaEstudio programa = new ProgramaEstudio();
        programa.setNombre(nombre);
        programa.setDescripcion(descripcion);
        programa.setEstado(true);
        programaEstudioRepository.save(programa);
    }

    private void sembrarConvocatoria() {
        if (convocatoriaRepository.existsByNombreIgnoreCase("CNA 2026-I")) return;
        Convocatoria convocatoria = new Convocatoria();
        convocatoria.setNombre("CNA 2026-I");
        convocatoria.setFechaInicio(LocalDate.of(2026, 1, 5));
        convocatoria.setFechaFin(LocalDate.of(2027, 3, 31));
        convocatoria.setEstado(EstadoConvocatoria.ACTIVA);
        convocatoriaRepository.save(convocatoria);
    }
}

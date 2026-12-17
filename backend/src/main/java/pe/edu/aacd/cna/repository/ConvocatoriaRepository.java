package pe.edu.aacd.cna.repository;

import java.time.LocalDate;
import java.time.ZoneId;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import pe.edu.aacd.cna.entity.Convocatoria;
import pe.edu.aacd.cna.entity.enums.EstadoConvocatoria;

public interface ConvocatoriaRepository extends JpaRepository<Convocatoria, Long> {

    Optional<Convocatoria> findFirstByEstadoOrderByFechaInicioDesc(EstadoConvocatoria estado);

    Optional<Convocatoria> findFirstByEstadoAndFechaInicioLessThanEqualAndFechaFinGreaterThanEqualOrderByFechaInicioDesc(
            EstadoConvocatoria estado, LocalDate inicioHasta, LocalDate finDesde);

    List<Convocatoria> findByEstado(EstadoConvocatoria estado);

    List<Convocatoria> findAllByOrderByFechaInicioDesc();

    boolean existsByNombreIgnoreCase(String nombre);
}

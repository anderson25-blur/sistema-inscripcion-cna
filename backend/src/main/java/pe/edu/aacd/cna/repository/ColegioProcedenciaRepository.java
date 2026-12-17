package pe.edu.aacd.cna.repository;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import pe.edu.aacd.cna.entity.ColegioProcedencia;

public interface ColegioProcedenciaRepository extends JpaRepository<ColegioProcedencia, Long> {

    List<ColegioProcedencia> findByNombreBusquedaContainingOrderByNombreAsc(String termino, Pageable pageable);
}

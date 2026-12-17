package pe.edu.aacd.cna.service;

import java.util.Comparator;
import java.util.List;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import pe.edu.aacd.cna.dto.response.ColegioResponse;
import pe.edu.aacd.cna.entity.ColegioProcedencia;
import pe.edu.aacd.cna.repository.ColegioProcedenciaRepository;

@Service
public class ColegioService {

    private static final int MIN_CARACTERES = 3;
    private static final int MAX_CARACTERES = 60;
    private static final int CANDIDATOS = 200;
    private static final int LIMITE = 10;

    private final ColegioProcedenciaRepository repository;

    public ColegioService(ColegioProcedenciaRepository repository) {
        this.repository = repository;
    }

    /** Busca colegios que contengan el texto, ignorando tildes y mayúsculas; prioriza los que empiezan con él. */
    public List<ColegioResponse> buscar(String consulta) {
        String termino = ColegioProcedencia.normalizar(consulta == null ? "" : consulta);
        if (termino.length() > MAX_CARACTERES) {
            termino = termino.substring(0, MAX_CARACTERES);
        }
        if (termino.length() < MIN_CARACTERES) {
            return List.of();
        }
        final String buscado = termino;
        return repository.findByNombreBusquedaContainingOrderByNombreAsc(buscado, PageRequest.of(0, CANDIDATOS))
                .stream()
                .sorted(Comparator.comparingInt((ColegioProcedencia c) -> rango(c.getNombreBusqueda(), buscado))
                        .thenComparing(ColegioProcedencia::getNombre))
                .limit(LIMITE)
                .map(c -> new ColegioResponse(c.getId(), c.getNombre(), c.getDistrito()))
                .toList();
    }

    private static int rango(String nombre, String termino) {
        if (nombre.startsWith(termino)) {
            return 0;
        }
        return nombre.contains(" " + termino) ? 1 : 2;
    }
}

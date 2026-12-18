package pe.edu.aacd.cna.service;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.dao.DataAccessException;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import pe.edu.aacd.cna.dto.response.ColegioResponse;
import pe.edu.aacd.cna.entity.ColegioProcedencia;
import pe.edu.aacd.cna.repository.ColegioProcedenciaRepository;

@Service
public class ColegioService {

    private static final Logger LOGGER = LoggerFactory.getLogger(ColegioService.class);
    private static final int MIN_CARACTERES = 3;
    private static final int MAX_CARACTERES = 60;
    private static final int CANDIDATOS = 200;
    private static final int LIMITE = 10;

    private final ColegioProcedenciaRepository repository;
    private final Resource archivo;

    public ColegioService(
            ColegioProcedenciaRepository repository,
            @Value("${app.colegios.archivo}") Resource archivo
    ) {
        this.repository = repository;
        this.archivo = archivo;
    }

    /**
     * Busca en la tabla cuando está disponible. Si está vacía o no se puede consultar,
     * usa el CSV empaquetado como respaldo de solo lectura: nunca inserta filas en TiDB.
     */
    public List<ColegioResponse> buscar(String consulta) {
        String termino = ColegioProcedencia.normalizar(consulta == null ? "" : consulta);
        if (termino.length() > MAX_CARACTERES) termino = termino.substring(0, MAX_CARACTERES);
        if (termino.length() < MIN_CARACTERES) return List.of();

        final String buscado = termino;
        try {
            List<ColegioProcedencia> encontrados = repository.findByNombreBusquedaContainingOrderByNombreAsc(
                    buscado, PageRequest.of(0, CANDIDATOS)
            );
            if (encontrados != null && !encontrados.isEmpty()) {
                return encontrados.stream()
                        .sorted(Comparator.comparingInt((ColegioProcedencia c) -> rango(c.getNombreBusqueda(), buscado))
                                .thenComparing(ColegioProcedencia::getNombre))
                        .limit(LIMITE)
                        .map(c -> new ColegioResponse(c.getId(), c.getNombre(), c.getDistrito()))
                        .toList();
            }
        } catch (DataAccessException ex) {
            LOGGER.warn("No se pudo consultar el catálogo de colegios en la base de datos. Se usará el CSV de solo lectura.");
        }
        return buscarEnArchivo(buscado);
    }

    private List<ColegioResponse> buscarEnArchivo(String termino) {
        List<ColegioResponse> encontrados = new ArrayList<>();
        long idTemporal = -1L;
        try (BufferedReader lector = new BufferedReader(
                new InputStreamReader(archivo.getInputStream(), StandardCharsets.UTF_8))) {
            lector.readLine();
            String linea;
            while ((linea = lector.readLine()) != null) {
                String[] columnas = linea.replace("\uFEFF", "").split(";", -1);
                if (columnas.length < 4 || columnas[1].isBlank()) continue;

                String nombre = columnas[1].trim();
                String normalizado = ColegioProcedencia.normalizar(nombre);
                if (!normalizado.contains(termino)) continue;

                String distrito = columnas[2] == null || columnas[2].isBlank() ? null : columnas[2].trim();
                encontrados.add(new ColegioResponse(
                        idTemporal--,
                        nombre.toUpperCase(Locale.forLanguageTag("es-PE")),
                        distrito
                ));
            }
        } catch (IOException ex) {
            LOGGER.error("No se pudo leer el catálogo CSV de colegios.", ex);
            return List.of();
        }

        return encontrados.stream()
                .sorted(Comparator.comparingInt((ColegioResponse c) ->
                                rango(ColegioProcedencia.normalizar(c.nombre()), termino))
                        .thenComparing(ColegioResponse::nombre))
                .limit(LIMITE)
                .toList();
    }

    private static int rango(String nombre, String termino) {
        if (nombre.startsWith(termino)) return 0;
        return nombre.contains(" " + termino) ? 1 : 2;
    }
}

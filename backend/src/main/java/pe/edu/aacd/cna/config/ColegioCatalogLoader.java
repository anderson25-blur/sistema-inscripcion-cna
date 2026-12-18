package pe.edu.aacd.cna.config;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;

import pe.edu.aacd.cna.entity.ColegioProcedencia;
import pe.edu.aacd.cna.repository.ColegioProcedenciaRepository;

/**
 * Carga masiva opcional del catálogo de colegios.
 * Solo se ejecuta cuando APP_INITIALIZATION_ENABLED=true y la tabla está vacía.
 */
@Component
@ConditionalOnProperty(prefix = "app.initialization", name = "enabled", havingValue = "true")
public class ColegioCatalogLoader implements CommandLineRunner {

    private static final Logger LOGGER = LoggerFactory.getLogger(ColegioCatalogLoader.class);

    private final ColegioProcedenciaRepository repository;
    private final Resource archivo;

    public ColegioCatalogLoader(
            ColegioProcedenciaRepository repository,
            @Value("${app.colegios.archivo}") Resource archivo
    ) {
        this.repository = repository;
        this.archivo = archivo;
    }

    @Override
    public void run(String... args) throws IOException {
        if (repository.count() > 0) {
            LOGGER.info("Catálogo de colegios existente; se omite la carga inicial.");
            return;
        }
        List<ColegioProcedencia> colegios = new ArrayList<>();
        try (BufferedReader lector = new BufferedReader(
                new InputStreamReader(archivo.getInputStream(), StandardCharsets.UTF_8))) {
            lector.readLine();
            String linea;
            while ((linea = lector.readLine()) != null) {
                String[] columnas = linea.replace("\uFEFF", "").split(";", -1);
                if (columnas.length < 4 || columnas[1].isBlank()) continue;
                colegios.add(new ColegioProcedencia(columnas[0], columnas[1], columnas[2], columnas[3]));
            }
        }
        if (!colegios.isEmpty()) {
            repository.saveAll(colegios);
            LOGGER.info("Catálogo inicial de colegios cargado: {} registros.", colegios.size());
        }
    }
}

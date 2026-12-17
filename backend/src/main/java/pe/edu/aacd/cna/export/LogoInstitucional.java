package pe.edu.aacd.cna.export;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;

/**
 * Logo institucional para PDF y Excel. Orden de prioridad:
 * 1) archivo indicado en la variable de entorno LOGO_INSTITUCION,
 * 2) /images/logo-institucion.png dentro del proyecto,
 * 3) /images/logo-cna.png como respaldo.
 */
public final class LogoInstitucional {

    private static final String VARIABLE = "LOGO_INSTITUCION";
    private static final String RECURSO_INSTITUCION = "/images/logo-institucion.png";
    private static final String RECURSO_RESPALDO = "/images/logo-cna.png";

    private LogoInstitucional() {
    }

    public static InputStream abrir() throws IOException {
        String ruta = System.getenv(VARIABLE);
        if (ruta != null && !ruta.isBlank() && Files.exists(Path.of(ruta))) {
            return Files.newInputStream(Path.of(ruta));
        }
        InputStream institucional = LogoInstitucional.class.getResourceAsStream(RECURSO_INSTITUCION);
        return institucional != null ? institucional : LogoInstitucional.class.getResourceAsStream(RECURSO_RESPALDO);
    }
}

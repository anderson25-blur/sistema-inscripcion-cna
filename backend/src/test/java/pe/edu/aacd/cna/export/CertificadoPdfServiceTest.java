package pe.edu.aacd.cna.export;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;

import org.junit.jupiter.api.Test;

import pe.edu.aacd.cna.dto.response.InscripcionResponse;

class CertificadoPdfServiceTest {

    @Test
    void generaCertificadoPdfValidoConQr() {
        CertificadoPdfService service = new CertificadoPdfService();
        InscripcionResponse ficha = new InscripcionResponse(
                15L,
                "CNA-000015",
                "18/12/2026 09:00",
                "VERIFICADA",
                "45678912",
                "Ana Lucía",
                "Quispe Rojas",
                "I.E. Santa Isabel",
                "956412378",
                1L,
                "Computación e Informática",
                1L,
                "CNA 2026-I"
        );
        CertificadoOpciones opciones = new CertificadoOpciones(
                "120 horas académicas",
                "Culminación satisfactoria de los estudios del programa.",
                "Dirección Académica · CNA",
                "IESTP Andrés Avelino Cáceres Dorregaray",
                LocalDate.of(2026, 12, 18),
                "https://cna.example.edu.pe/verificar/CNA-000015"
        );

        byte[] pdf = service.generar(ficha, opciones);
        String header = new String(pdf, 0, Math.min(pdf.length, 8), StandardCharsets.US_ASCII);

        assertTrue(pdf.length > 2000, "El PDF del certificado debe tener contenido sustancial");
        assertTrue(header.startsWith("%PDF-"), "El archivo generado debe ser un PDF válido");
    }
}

package pe.edu.aacd.cna.export;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.time.format.DateTimeFormatter;
import java.util.List;

import org.springframework.stereotype.Component;

import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.Image;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.ColumnText;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfPageEventHelper;
import com.lowagie.text.pdf.PdfWriter;

import pe.edu.aacd.cna.dto.response.InscripcionResponse;
import pe.edu.aacd.cna.exception.ExportException;

@Component
public class PdfReporteStrategy implements ReporteExportStrategy {

    private static final Color NAVY = new Color(21, 54, 74);
    private static final Color GOLD = new Color(185, 133, 59);
    private static final Color GOLD_SOFT = new Color(217, 173, 101);
    private static final Color ZEBRA = new Color(243, 247, 246);
    private static final Color BORDER = new Color(220, 231, 227);
    private static final Color TEXT = new Color(55, 69, 77);
    private static final Color MUTED = new Color(96, 116, 126);
    private static final DateTimeFormatter EMISION = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    private static final Font TITLE = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 13, Color.WHITE);
    private static final Font SUBTITLE = FontFactory.getFont(FontFactory.HELVETICA, 9, GOLD_SOFT);
    private static final Font META = FontFactory.getFont(FontFactory.HELVETICA, 8, Color.WHITE);
    private static final Font FILTERS = FontFactory.getFont(FontFactory.HELVETICA, 8.5f, MUTED);
    private static final Font HEADER = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8, Color.WHITE);
    private static final Font CELL = FontFactory.getFont(FontFactory.HELVETICA, 8, TEXT);
    private static final Font FOOTER = FontFactory.getFont(FontFactory.HELVETICA, 7.5f, MUTED);

    private static final List<String> COLUMNAS = List.of(
            "Código", "Fecha", "Estado inscripción", "Estado académico", "DNI",
            "Nombres", "Apellidos", "Celular", "Colegio", "Programa",
            "Convocatoria", "Fecha culminación", "Código certificado"
    );

    @Override
    public String formato() {
        return "pdf";
    }

    @Override
    public String contentType() {
        return "application/pdf";
    }

    @Override
    public String nombreArchivo() {
        return "inscripciones-cna.pdf";
    }

    @Override
    public byte[] exportar(List<InscripcionResponse> filas, ReporteMetadata metadata) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4.rotate(), 28, 28, 28, 42);
            PdfWriter writer = PdfWriter.getInstance(document, out);
            writer.setPageEvent(new PiePagina(filas.size()));
            document.open();
            agregarCabecera(document, metadata);

            PdfPTable table = new PdfPTable(new float[] {
                    1.35f, 1.45f, 1.35f, 1.45f, 1.0f, 1.55f, 1.55f,
                    1.05f, 1.75f, 1.85f, 1.25f, 1.3f, 1.65f
            });
            table.setWidthPercentage(100);
            table.setSpacingBefore(8);
            table.setHeaderRows(1);
            for (String columna : COLUMNAS) {
                table.addCell(encabezado(columna));
            }
            if (filas.isEmpty()) {
                PdfPCell vacio = new PdfPCell(new Phrase("No hay inscripciones con los filtros aplicados.", CELL));
                vacio.setColspan(COLUMNAS.size());
                vacio.setPadding(10);
                vacio.setHorizontalAlignment(Element.ALIGN_CENTER);
                vacio.setBorderColor(BORDER);
                table.addCell(vacio);
            }
            for (int i = 0; i < filas.size(); i++) {
                InscripcionResponse fila = filas.get(i);
                Color fondo = i % 2 == 1 ? ZEBRA : Color.WHITE;
                for (String valor : List.of(
                        fila.codigo(), fila.fecha(), fila.estado(), fila.estadoAcademico(), fila.dni(),
                        fila.nombres(), fila.apellidos(), fila.celular(), fila.colegio(), fila.programa(),
                        fila.convocatoria(), fila.fechaCulminacion() == null ? "" : fila.fechaCulminacion(),
                        fila.codigoCertificado() == null ? "" : fila.codigoCertificado())) {
                    table.addCell(celda(valor, fondo));
                }
            }
            document.add(table);
            document.close();
            return out.toByteArray();
        } catch (DocumentException | IOException ex) {
            throw new ExportException("No se pudo generar el archivo PDF.", ex);
        }
    }

    private void agregarCabecera(Document document, ReporteMetadata metadata) throws DocumentException, IOException {
        PdfPTable header = new PdfPTable(new float[] {1f, 7f, 2.6f});
        header.setWidthPercentage(100);

        PdfPCell logoCell = bandaNavy();
        logoCell.setBackgroundColor(Color.WHITE);
        logoCell.setPadding(6);
        Image logo = cargarLogo();
        if (logo != null) {
            logo.scaleToFit(52, 52);
            logo.setAlignment(Element.ALIGN_CENTER);
            logoCell.addElement(logo);
        } else {
            logoCell.addElement(new Phrase("IESTP", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, NAVY)));
        }
        header.addCell(logoCell);

        PdfPCell titulo = bandaNavy();
        titulo.addElement(new Paragraph("IESTP \"Andrés Avelino Cáceres Dorregaray\" — CNA", TITLE));
        titulo.addElement(new Paragraph("Centro de Nivelación Académica · Reporte de inscripciones de postulantes", SUBTITLE));
        header.addCell(titulo);

        PdfPCell emision = bandaNavy();
        Paragraph fecha = new Paragraph("Emitido: " + metadata.emitido().format(EMISION), META);
        fecha.setAlignment(Element.ALIGN_RIGHT);
        emision.addElement(fecha);
        header.addCell(emision);
        document.add(header);

        PdfPTable linea = new PdfPTable(1);
        linea.setWidthPercentage(100);
        PdfPCell dorada = new PdfPCell();
        dorada.setFixedHeight(3.5f);
        dorada.setBackgroundColor(GOLD);
        dorada.setBorder(0);
        linea.addCell(dorada);
        document.add(linea);

        Paragraph filtros = new Paragraph("Filtros aplicados: " + metadata.filtros(), FILTERS);
        filtros.setSpacingBefore(6);
        document.add(filtros);
    }

    private PdfPCell bandaNavy() {
        PdfPCell cell = new PdfPCell();
        cell.setBackgroundColor(NAVY);
        cell.setBorder(0);
        cell.setPadding(8);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        return cell;
    }

    private Image cargarLogo() throws IOException {
        try (InputStream input = LogoInstitucional.abrir()) {
            if (input == null) {
                return null;
            }
            return Image.getInstance(input.readAllBytes());
        } catch (DocumentException ex) {
            return null;
        }
    }

    private PdfPCell encabezado(String texto) {
        PdfPCell cell = new PdfPCell(new Phrase(texto, HEADER));
        cell.setBackgroundColor(NAVY);
        cell.setBorderColor(NAVY);
        cell.setPadding(6);
        return cell;
    }

    private PdfPCell celda(String valor, Color fondo) {
        PdfPCell cell = new PdfPCell(new Phrase(valor == null ? "" : valor, CELL));
        cell.setBackgroundColor(fondo);
        cell.setBorderColor(BORDER);
        cell.setPadding(4.5f);
        return cell;
    }

    private static final class PiePagina extends PdfPageEventHelper {

        private final int total;

        private PiePagina(int total) {
            this.total = total;
        }

        @Override
        public void onEndPage(PdfWriter writer, Document document) {
            float y = document.bottom() - 20;
            ColumnText.showTextAligned(
                    writer.getDirectContent(),
                    Element.ALIGN_LEFT,
                    new Phrase("Total de registros: " + total + " · Sistema de Inscripciones CNA", FOOTER),
                    document.left(),
                    y,
                    0
            );
            ColumnText.showTextAligned(
                    writer.getDirectContent(),
                    Element.ALIGN_RIGHT,
                    new Phrase("Página " + writer.getPageNumber(), FOOTER),
                    document.right(),
                    y,
                    0
            );
        }
    }
}

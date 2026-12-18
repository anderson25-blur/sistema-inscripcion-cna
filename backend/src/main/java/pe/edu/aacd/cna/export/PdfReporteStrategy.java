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

    private static final Color INK = new Color(48, 37, 43);
    private static final Color CLAY = new Color(196, 93, 67);
    private static final Color CLAY_SOFT = new Color(226, 138, 104);
    private static final Color MOSS = new Color(119, 128, 91);
    private static final Color PAPER = new Color(251, 248, 242);
    private static final Color ROW = new Color(246, 240, 232);
    private static final Color LINE = new Color(230, 222, 211);
    private static final Color TEXT = new Color(73, 59, 54);
    private static final Color MUTED = new Color(138, 125, 116);

    private static final DateTimeFormatter EMISION = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    private static final Font INSTITUCION = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, Color.WHITE);
    private static final Font SUBTITULO = FontFactory.getFont(FontFactory.HELVETICA, 8.5f, CLAY_SOFT);
    private static final Font FECHA = FontFactory.getFont(FontFactory.HELVETICA, 8, Color.WHITE);
    private static final Font TITULO = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 21, INK);
    private static final Font TEXTO_META = FontFactory.getFont(FontFactory.HELVETICA, 8.5f, MUTED);
    private static final Font TEXTO_NOTA = FontFactory.getFont(FontFactory.HELVETICA_OBLIQUE, 8, MOSS);
    private static final Font HEADER = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 7.5f, Color.WHITE);
    private static final Font CELL = FontFactory.getFont(FontFactory.HELVETICA, 7.7f, TEXT);
    private static final Font CELL_BOLD = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 7.7f, INK);
    private static final Font FOOTER = FontFactory.getFont(FontFactory.HELVETICA, 7.5f, MUTED);

    private static final List<String> COLUMNAS = List.of(
            "Código", "Fecha de registro", "Estado inscripción", "Etapa académica",
            "DNI", "Nombres", "Apellidos", "Celular", "Colegio de procedencia",
            "Programa de estudio", "Convocatoria", "Fecha de culminación", "Código certificado"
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
        return "informe-academico-cna.pdf";
    }

    @Override
    public byte[] exportar(List<InscripcionResponse> filas, ReporteMetadata metadata) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A3.rotate(), 30, 30, 30, 42);
            PdfWriter writer = PdfWriter.getInstance(document, out);
            writer.setPageEvent(new PiePagina(filas.size()));
            document.open();

            agregarCabecera(document, metadata);
            agregarResumen(document, filas.size());

            PdfPTable table = new PdfPTable(new float[] {
                    1.25f, 1.5f, 1.35f, 1.45f, 1.0f, 1.6f, 1.6f,
                    1.05f, 2.0f, 2.0f, 1.25f, 1.4f, 1.65f
            });
            table.setWidthPercentage(100);
            table.setSpacingBefore(10);
            table.setHeaderRows(1);
            table.setSplitRows(true);
            table.setKeepTogether(false);

            for (String columna : COLUMNAS) {
                table.addCell(encabezado(columna));
            }

            if (filas.isEmpty()) {
                PdfPCell vacio = new PdfPCell(new Phrase(
                        "No se encontraron registros con los criterios seleccionados.", CELL
                ));
                vacio.setColspan(COLUMNAS.size());
                vacio.setPadding(16);
                vacio.setHorizontalAlignment(Element.ALIGN_CENTER);
                vacio.setBackgroundColor(PAPER);
                vacio.setBorderColor(LINE);
                table.addCell(vacio);
            }

            for (int i = 0; i < filas.size(); i++) {
                InscripcionResponse fila = filas.get(i);
                Color fondo = i % 2 == 0 ? PAPER : ROW;
                String[] valores = valores(fila);
                for (int columna = 0; columna < valores.length; columna++) {
                    table.addCell(celda(valores[columna], fondo, columna == 0));
                }
            }

            document.add(table);
            document.close();
            return out.toByteArray();
        } catch (DocumentException | IOException ex) {
            throw new ExportException("No se pudo generar el informe PDF de inscripciones.", ex);
        }
    }

    private void agregarCabecera(Document document, ReporteMetadata metadata) throws DocumentException, IOException {
        PdfPTable cabecera = new PdfPTable(new float[] {0.8f, 7.2f, 2.2f});
        cabecera.setWidthPercentage(100);

        PdfPCell logoCell = new PdfPCell();
        logoCell.setBackgroundColor(INK);
        logoCell.setBorder(0);
        logoCell.setPadding(9);
        logoCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        Image logo = cargarLogo();
        if (logo != null) {
            logo.scaleToFit(48, 48);
            logo.setAlignment(Element.ALIGN_CENTER);
            logoCell.addElement(logo);
        } else {
            logoCell.addElement(new Phrase("CNA", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, Color.WHITE)));
        }
        cabecera.addCell(logoCell);

        PdfPCell identidad = banda();
        identidad.addElement(new Paragraph(
                "IESTP “ANDRÉS AVELINO CÁCERES DORREGARAY”", INSTITUCION
        ));
        identidad.addElement(new Paragraph(
                "CENTRO DE NIVELACIÓN ACADÉMICA · GESTIÓN INSTITUCIONAL", SUBTITULO
        ));
        cabecera.addCell(identidad);

        PdfPCell fecha = banda();
        Paragraph generado = new Paragraph(
                "FECHA DE EMISIÓN\n" + metadata.emitido().format(EMISION), FECHA
        );
        generado.setAlignment(Element.ALIGN_RIGHT);
        fecha.addElement(generado);
        cabecera.addCell(fecha);

        document.add(cabecera);

        PdfPTable acento = new PdfPTable(new float[] {3f, 1f});
        acento.setWidthPercentage(100);
        acento.setSpacingAfter(14);
        acento.addCell(franja(CLAY));
        acento.addCell(franja(MOSS));

        PdfPCell titulo = new PdfPCell(new Phrase("INFORME DE INSCRIPCIONES", TITULO));
        titulo.setBorder(0);
        titulo.setPadding(0);
        titulo.setPaddingBottom(3);
        document.add(acento);
        document.add(titulo);

        Paragraph descripcion = new Paragraph(
                "Relación de postulantes, situación administrativa y seguimiento académico.",
                TEXTO_META
        );
        descripcion.setSpacingBefore(2);
        descripcion.setSpacingAfter(7);
        document.add(descripcion);

        Paragraph filtros = new Paragraph("CRITERIOS DEL INFORME  ·  " + metadata.filtros(), TEXTO_META);
        filtros.setSpacingAfter(8);
        document.add(filtros);

        Paragraph nota = new Paragraph(
                "La inscripción y la culminación académica son etapas diferentes. El código de certificado se asigna únicamente después de validar la culminación.",
                TEXTO_NOTA
        );
        nota.setSpacingAfter(4);
        document.add(nota);
    }

    private void agregarResumen(Document document, int total) throws DocumentException {
        PdfPTable resumen = new PdfPTable(new float[] {1f, 5f});
        resumen.setWidthPercentage(100);
        resumen.setSpacingBefore(2);

        PdfPCell etiqueta = new PdfPCell(new Phrase("REGISTROS INCLUIDOS", HEADER));
        etiqueta.setBackgroundColor(MOSS);
        etiqueta.setBorder(0);
        etiqueta.setPadding(8);
        resumen.addCell(etiqueta);

        PdfPCell cantidad = new PdfPCell(new Phrase(
                String.format("%,d expediente(s)", total),
                FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, INK)
        ));
        cantidad.setBackgroundColor(ROW);
        cantidad.setBorder(0);
        cantidad.setPadding(8);
        resumen.addCell(cantidad);
        document.add(resumen);
    }

    private String[] valores(InscripcionResponse fila) {
        return new String[] {
                texto(fila.codigo()),
                texto(fila.fecha()),
                texto(fila.estado()),
                texto(fila.estadoAcademico()),
                texto(fila.dni()),
                texto(fila.nombres()),
                texto(fila.apellidos()),
                texto(fila.celular()),
                texto(fila.colegio()),
                texto(fila.programa()),
                texto(fila.convocatoria()),
                texto(fila.fechaCulminacion()),
                texto(fila.codigoCertificado())
        };
    }

    private String texto(String value) {
        return value == null || value.isBlank() ? "—" : value;
    }

    private PdfPCell banda() {
        PdfPCell cell = new PdfPCell();
        cell.setBackgroundColor(INK);
        cell.setBorder(0);
        cell.setPadding(10);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        return cell;
    }

    private PdfPCell franja(Color color) {
        PdfPCell cell = new PdfPCell();
        cell.setFixedHeight(3.5f);
        cell.setBackgroundColor(color);
        cell.setBorder(0);
        return cell;
    }

    private PdfPCell encabezado(String texto) {
        PdfPCell cell = new PdfPCell(new Phrase(texto, HEADER));
        cell.setBackgroundColor(CLAY);
        cell.setBorderColor(CLAY);
        cell.setPaddingTop(8);
        cell.setPaddingBottom(8);
        cell.setPaddingLeft(5);
        cell.setPaddingRight(5);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        return cell;
    }

    private PdfPCell celda(String valor, Color fondo, boolean codigo) {
        PdfPCell cell = new PdfPCell(new Phrase(valor, codigo ? CELL_BOLD : CELL));
        cell.setBackgroundColor(fondo);
        cell.setBorderColor(LINE);
        cell.setBorderWidth(.45f);
        cell.setPaddingTop(7);
        cell.setPaddingBottom(7);
        cell.setPaddingLeft(5);
        cell.setPaddingRight(5);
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

    private static final class PiePagina extends PdfPageEventHelper {

        private final int total;

        private PiePagina(int total) {
            this.total = total;
        }

        @Override
        public void onEndPage(PdfWriter writer, Document document) {
            float y = document.bottom() - 22;
            ColumnText.showTextAligned(
                    writer.getDirectContent(),
                    Element.ALIGN_LEFT,
                    new Phrase(
                            "CNA  ·  DOCUMENTO DE USO ADMINISTRATIVO  ·  " + total + " EXPEDIENTE(S)",
                            FOOTER
                    ),
                    document.left(),
                    y,
                    0
            );
            ColumnText.showTextAligned(
                    writer.getDirectContent(),
                    Element.ALIGN_RIGHT,
                    new Phrase("PÁGINA " + writer.getPageNumber(), FOOTER),
                    document.right(),
                    y,
                    0
            );
        }
    }
}

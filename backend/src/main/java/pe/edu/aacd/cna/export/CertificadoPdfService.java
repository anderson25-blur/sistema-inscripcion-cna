package pe.edu.aacd.cna.export;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.time.format.DateTimeFormatter;
import java.util.EnumMap;
import java.util.Locale;
import java.util.Map;

import org.springframework.stereotype.Component;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.WriterException;
import com.google.zxing.client.j2se.MatrixToImageConfig;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;
import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.Image;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.Rectangle;
import com.lowagie.text.pdf.PdfContentByte;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;

import pe.edu.aacd.cna.dto.response.InscripcionResponse;
import pe.edu.aacd.cna.exception.ExportException;

@Component
public class CertificadoPdfService {

    private static final Color INK = new Color(15, 23, 42);
    private static final Color CYAN = new Color(6, 182, 212);
    private static final Color CYAN_DARK = new Color(8, 145, 178);
    private static final Color INDIGO = new Color(79, 70, 229);
    private static final Color SLATE = new Color(71, 85, 105);
    private static final Color SURFACE = new Color(248, 250, 252);
    private static final Color LINE = new Color(203, 213, 225);

    private static final DateTimeFormatter FECHA_LARGA =
            DateTimeFormatter.ofPattern("d 'de' MMMM 'de' yyyy", new Locale("es", "PE"));

    public byte[] generar(InscripcionResponse ficha, CertificadoOpciones opciones) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4.rotate(), 48, 48, 42, 36);
            PdfWriter writer = PdfWriter.getInstance(document, out);
            document.open();

            dibujarMarco(writer, document);
            agregarEncabezado(document, ficha);
            agregarCuerpo(document, ficha, opciones);
            agregarPieYFirmas(document, ficha, opciones);

            document.close();
            return out.toByteArray();
        } catch (DocumentException | IOException | WriterException ex) {
            throw new ExportException("No se pudo generar el certificado PDF.", ex);
        }
    }

    private void dibujarMarco(PdfWriter writer, Document document) {
        Rectangle page = document.getPageSize();
        float w = page.getWidth();
        float h = page.getHeight();
        PdfContentByte cb = writer.getDirectContentUnder();

        // Fondo sutil
        cb.setColorFill(SURFACE);
        cb.rectangle(0, 0, w, h);
        cb.fill();

        // Tarjeta interior blanca
        cb.setColorFill(Color.WHITE);
        cb.rectangle(26, 26, w - 52, h - 52);
        cb.fill();

        // Marco exterior oscuro
        cb.setColorStroke(INK);
        cb.setLineWidth(4.5f);
        cb.rectangle(26, 26, w - 52, h - 52);
        cb.stroke();

        // Línea interior cian
        cb.setColorStroke(CYAN);
        cb.setLineWidth(1.2f);
        cb.rectangle(34, 34, w - 68, h - 68);
        cb.stroke();

        // Franja superior decorativa
        cb.setColorFill(INK);
        cb.rectangle(26, h - 38, w - 52, 12);
        cb.fill();

        cb.setColorFill(CYAN);
        cb.rectangle(26, h - 41, (w - 52) * 0.55f, 3);
        cb.fill();

        cb.setColorFill(INDIGO);
        cb.rectangle(26 + (w - 52) * 0.55f, h - 41, (w - 52) * 0.45f, 3);
        cb.fill();
    }

    private void agregarEncabezado(Document document, InscripcionResponse ficha) throws DocumentException, IOException {
        PdfPTable header = new PdfPTable(new float[] {1.3f, 6.2f, 2.5f});
        header.setWidthPercentage(100);
        header.setSpacingBefore(6);

        PdfPCell logoCell = celdaLimpia();
        logoCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        Image logo = cargarLogo();
        if (logo != null) {
            logo.scaleToFit(62, 62);
            logo.setAlignment(Element.ALIGN_LEFT);
            logoCell.addElement(logo);
        }
        header.addCell(logoCell);

        PdfPCell institucionCell = celdaLimpia();
        institucionCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        Paragraph p1 = new Paragraph("REPÚBLICA DEL PERÚ · EDUCACIÓN SUPERIOR TECNOLÓGICA",
                FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8.5f, CYAN_DARK));
        Paragraph p2 = new Paragraph("I.E.S.T.P. «ANDRÉS AVELINO CÁCERES DORREGARAY»",
                FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, INK));
        Paragraph p3 = new Paragraph("CENTRO DE NIVELACIÓN ACADÉMICA (CNA)",
                FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, INDIGO));
        p2.setSpacingBefore(2);
        p3.setSpacingBefore(2);
        institucionCell.addElement(p1);
        institucionCell.addElement(p2);
        institucionCell.addElement(p3);
        header.addCell(institucionCell);

        PdfPCell codigoCell = celdaLimpia();
        codigoCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        codigoCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
        Paragraph regLabel = new Paragraph("REGISTRO OFICIAL",
                FontFactory.getFont(FontFactory.HELVETICA_BOLD, 7.5f, SLATE));
        regLabel.setAlignment(Element.ALIGN_RIGHT);
        Paragraph regCode = new Paragraph(ficha.codigo(),
                FontFactory.getFont(FontFactory.COURIER_BOLD, 12, INK));
        regCode.setAlignment(Element.ALIGN_RIGHT);
        Paragraph regConv = new Paragraph(ficha.convocatoria(),
                FontFactory.getFont(FontFactory.HELVETICA, 8.5f, CYAN_DARK));
        regConv.setAlignment(Element.ALIGN_RIGHT);
        codigoCell.addElement(regLabel);
        codigoCell.addElement(regCode);
        codigoCell.addElement(regConv);
        header.addCell(codigoCell);

        document.add(header);
    }

    private void agregarCuerpo(Document document, InscripcionResponse ficha, CertificadoOpciones opciones)
            throws DocumentException {
        Paragraph titulo = new Paragraph("CERTIFICADO DE CULMINACIÓN DE CARRERA",
                FontFactory.getFont(FontFactory.HELVETICA_BOLD, 22, INK));
        titulo.setAlignment(Element.ALIGN_CENTER);
        titulo.setSpacingBefore(14);
        document.add(titulo);

        PdfPTable separador = new PdfPTable(1);
        separador.setWidthPercentage(34);
        separador.setSpacingBefore(6);
        PdfPCell linea = new PdfPCell();
        linea.setFixedHeight(2.5f);
        linea.setBackgroundColor(CYAN);
        linea.setBorder(Rectangle.NO_BORDER);
        separador.addCell(linea);
        document.add(separador);

        Paragraph otorga = new Paragraph("Se otorga el presente certificado académico a:",
                FontFactory.getFont(FontFactory.HELVETICA, 11, SLATE));
        otorga.setAlignment(Element.ALIGN_CENTER);
        otorga.setSpacingBefore(14);
        document.add(otorga);

        String nombreCompleto = (ficha.nombres() + " " + ficha.apellidos()).trim().toUpperCase(Locale.ROOT);
        Paragraph nombre = new Paragraph(nombreCompleto,
                FontFactory.getFont(FontFactory.HELVETICA_BOLD, 22, INK));
        nombre.setAlignment(Element.ALIGN_CENTER);
        nombre.setSpacingBefore(6);
        document.add(nombre);

        Paragraph dni = new Paragraph("Identificado(a) con DNI N.° " + ficha.dni(),
                FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10.5f, CYAN_DARK));
        dni.setAlignment(Element.ALIGN_CENTER);
        dni.setSpacingBefore(4);
        document.add(dni);

        String horasTexto = textoSeguro(opciones.horas(), "120 horas académicas");
        String mencionTexto = textoSeguro(opciones.mencion(), "Culminación satisfactoria de los estudios del programa.");

        Paragraph motivo = new Paragraph(
                "Por haber culminado satisfactoriamente el plan de estudios y módulos formativos correspondientes a la carrera técnica de:",
                FontFactory.getFont(FontFactory.HELVETICA, 11, SLATE));
        motivo.setAlignment(Element.ALIGN_CENTER);
        motivo.setSpacingBefore(14);
        motivo.setIndentationLeft(42);
        motivo.setIndentationRight(42);
        document.add(motivo);

        Paragraph programa = new Paragraph("« " + ficha.programa().toUpperCase(Locale.ROOT) + " »",
                FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, INDIGO));
        programa.setAlignment(Element.ALIGN_CENTER);
        programa.setSpacingBefore(7);
        document.add(programa);

        Paragraph detalle = new Paragraph(
                "Desarrollado durante la convocatoria " + ficha.convocatoria()
                        + " con una duración equivalente a " + horasTexto + ". " + mencionTexto,
                FontFactory.getFont(FontFactory.HELVETICA, 10, SLATE));
        detalle.setAlignment(Element.ALIGN_CENTER);
        detalle.setSpacingBefore(8);
        detalle.setIndentationLeft(52);
        detalle.setIndentationRight(52);
        document.add(detalle);

        Paragraph fecha = new Paragraph("Emitido el " + opciones.fechaEmision().format(FECHA_LARGA),
                FontFactory.getFont(FontFactory.HELVETICA_OBLIQUE, 9.5f, SLATE));
        fecha.setAlignment(Element.ALIGN_CENTER);
        fecha.setSpacingBefore(10);
        document.add(fecha);
    }

    private void agregarPieYFirmas(Document document, InscripcionResponse ficha, CertificadoOpciones opciones)
            throws DocumentException, IOException, WriterException {
        PdfPTable footer = new PdfPTable(new float[] {3.6f, 3.6f, 2.8f});
        footer.setWidthPercentage(100);
        footer.setSpacingBefore(22);

        String firmante = textoSeguro(opciones.firmante(), "Dirección Académica · CNA");
        String cargo = textoSeguro(opciones.cargo(), "IESTP Andrés Avelino Cáceres Dorregaray");

        PdfPCell firma1 = celdaLimpia();
        firma1.setVerticalAlignment(Element.ALIGN_BOTTOM);
        firma1.setPaddingRight(18);
        Paragraph linea1 = new Paragraph("____________________________________",
                FontFactory.getFont(FontFactory.HELVETICA, 9, SLATE));
        linea1.setAlignment(Element.ALIGN_CENTER);
        Paragraph nombre1 = new Paragraph(firmante,
                FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9.5f, INK));
        nombre1.setAlignment(Element.ALIGN_CENTER);
        nombre1.setSpacingBefore(3);
        Paragraph cargo1 = new Paragraph(cargo,
                FontFactory.getFont(FontFactory.HELVETICA, 8, SLATE));
        cargo1.setAlignment(Element.ALIGN_CENTER);
        firma1.addElement(linea1);
        firma1.addElement(nombre1);
        firma1.addElement(cargo1);
        footer.addCell(firma1);

        PdfPCell firma2 = celdaLimpia();
        firma2.setVerticalAlignment(Element.ALIGN_BOTTOM);
        firma2.setPaddingLeft(10);
        firma2.setPaddingRight(10);
        Paragraph linea2 = new Paragraph("____________________________________",
                FontFactory.getFont(FontFactory.HELVETICA, 9, SLATE));
        linea2.setAlignment(Element.ALIGN_CENTER);
        Paragraph nombre2 = new Paragraph("Secretaría Académica · CNA",
                FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9.5f, INK));
        nombre2.setAlignment(Element.ALIGN_CENTER);
        nombre2.setSpacingBefore(3);
        Paragraph cargo2 = new Paragraph("Registro y Certificación Institucional",
                FontFactory.getFont(FontFactory.HELVETICA, 8, SLATE));
        cargo2.setAlignment(Element.ALIGN_CENTER);
        firma2.addElement(linea2);
        firma2.addElement(nombre2);
        firma2.addElement(cargo2);
        footer.addCell(firma2);

        PdfPCell qrCell = new PdfPCell();
        qrCell.setBorderColor(LINE);
        qrCell.setBorderWidth(1f);
        qrCell.setBackgroundColor(SURFACE);
        qrCell.setPadding(8);
        qrCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        qrCell.setHorizontalAlignment(Element.ALIGN_CENTER);

        Image qrImage = generarQr(opciones.urlVerificacion());
        qrImage.scaleToFit(74, 74);
        qrImage.setAlignment(Element.ALIGN_CENTER);
        qrCell.addElement(qrImage);

        Paragraph qrCaption = new Paragraph("VERIFICACIÓN QR",
                FontFactory.getFont(FontFactory.HELVETICA_BOLD, 7, CYAN_DARK));
        qrCaption.setAlignment(Element.ALIGN_CENTER);
        qrCaption.setSpacingBefore(3);
        qrCell.addElement(qrCaption);

        Paragraph qrCodeText = new Paragraph(ficha.codigo(),
                FontFactory.getFont(FontFactory.COURIER_BOLD, 8, INK));
        qrCodeText.setAlignment(Element.ALIGN_CENTER);
        qrCell.addElement(qrCodeText);

        footer.addCell(qrCell);
        document.add(footer);
    }

    private Image generarQr(String contenido) throws WriterException, IOException, DocumentException {
        Map<EncodeHintType, Object> hints = new EnumMap<>(EncodeHintType.class);
        hints.put(EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.M);
        hints.put(EncodeHintType.CHARACTER_SET, StandardCharsets.UTF_8.name());
        hints.put(EncodeHintType.MARGIN, 1);

        BitMatrix matrix = new QRCodeWriter().encode(contenido, BarcodeFormat.QR_CODE, 220, 220, hints);
        try (ByteArrayOutputStream png = new ByteArrayOutputStream()) {
            MatrixToImageWriter.writeToStream(
                    matrix,
                    "PNG",
                    png,
                    new MatrixToImageConfig(0xFF0F172A, 0xFFFFFFFF)
            );
            return Image.getInstance(png.toByteArray());
        }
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

    private PdfPCell celdaLimpia() {
        PdfPCell cell = new PdfPCell();
        cell.setBorder(Rectangle.NO_BORDER);
        cell.setPadding(4);
        return cell;
    }

    private String textoSeguro(String valor, String respaldo) {
        return valor == null || valor.isBlank() ? respaldo : valor.trim();
    }
}

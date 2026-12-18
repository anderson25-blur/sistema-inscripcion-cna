package pe.edu.aacd.cna.export;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

import org.springframework.stereotype.Component;

import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.Image;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfContentByte;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;

import pe.edu.aacd.cna.entity.Inscripcion;
import pe.edu.aacd.cna.entity.enums.EstadoAcademico;
import pe.edu.aacd.cna.exception.BusinessRuleException;
import pe.edu.aacd.cna.exception.ExportException;

@Component
public class CertificadoPdfService {

    private static final Color NAVY = new Color(48, 37, 43);
    private static final Color TEAL = new Color(119, 128, 91);
    private static final Color GOLD = new Color(196, 93, 67);
    private static final Color TEXT = new Color(73, 59, 54);
    private static final DateTimeFormatter FECHA = DateTimeFormatter
            .ofPattern("d 'de' MMMM 'de' yyyy", new Locale("es", "PE"));

    private static final Font INSTITUCION = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, NAVY);
    private static final Font SUBTITULO = FontFactory.getFont(FontFactory.HELVETICA, 9, TEAL);
    private static final Font TITULO = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 28, NAVY);
    private static final Font TEXTO = FontFactory.getFont(FontFactory.HELVETICA, 12, TEXT);
    private static final Font NOMBRE = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 23, NAVY);
    private static final Font PROGRAMA = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 15, TEAL);
    private static final Font CODIGO = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, NAVY);
    private static final Font FIRMA = FontFactory.getFont(FontFactory.HELVETICA, 9, TEXT);

    public byte[] generar(Inscripcion inscripcion) {
        if (inscripcion.getEstadoAcademico() != EstadoAcademico.CULMINADO
                || inscripcion.getFechaCulminacion() == null
                || inscripcion.getCodigoCertificado() == null
                || inscripcion.getCodigoCertificado().isBlank()) {
            throw new BusinessRuleException(
                    "El certificado solo está disponible cuando la culminación del programa ha sido validada."
            );
        }

        try (ByteArrayOutputStream salida = new ByteArrayOutputStream()) {
            Document documento = new Document(PageSize.A4.rotate(), 58, 58, 34, 38);
            PdfWriter escritor = PdfWriter.getInstance(documento, salida);
            documento.open();

            dibujarMarco(escritor, documento);
            agregarLogo(documento);

            Paragraph nombreInstitucion = new Paragraph(
                    "INSTITUTO DE EDUCACIÓN SUPERIOR TECNOLÓGICO PÚBLICO", INSTITUCION
            );
            nombreInstitucion.setAlignment(Element.ALIGN_CENTER);
            documento.add(nombreInstitucion);

            Paragraph institucion = new Paragraph(
                    "“Andrés Avelino Cáceres Dorregaray”", INSTITUCION
            );
            institucion.setAlignment(Element.ALIGN_CENTER);
            institucion.setSpacingBefore(3);
            documento.add(institucion);

            Paragraph unidad = new Paragraph("CENTRO DE NIVELACIÓN ACADÉMICA · IESTP", SUBTITULO);
            unidad.setAlignment(Element.ALIGN_CENTER);
            unidad.setSpacingBefore(5);
            documento.add(unidad);

            Paragraph titulo = new Paragraph("CERTIFICADO DE CULMINACIÓN ACADÉMICA", TITULO);
            titulo.setAlignment(Element.ALIGN_CENTER);
            titulo.setSpacingBefore(24);
            titulo.setSpacingAfter(15);
            documento.add(titulo);

            Paragraph introduccion = new Paragraph("Se otorga el presente certificado a:", TEXTO);
            introduccion.setAlignment(Element.ALIGN_CENTER);
            documento.add(introduccion);

            String nombres = inscripcion.getPostulante().getNombres();
            String apellidos = inscripcion.getPostulante().getApellidos();
            Paragraph estudiante = new Paragraph((nombres + " " + apellidos).toUpperCase(), NOMBRE);
            estudiante.setAlignment(Element.ALIGN_CENTER);
            estudiante.setSpacingBefore(12);
            estudiante.setSpacingAfter(12);
            documento.add(estudiante);

            Paragraph texto = new Paragraph(
                    "Por haber culminado satisfactoriamente el programa de nivelación académica:",
                    TEXTO
            );
            texto.setAlignment(Element.ALIGN_CENTER);
            documento.add(texto);

            Paragraph programa = new Paragraph(inscripcion.getPrograma().getNombre(), PROGRAMA);
            programa.setAlignment(Element.ALIGN_CENTER);
            programa.setSpacingBefore(9);
            programa.setSpacingAfter(16);
            documento.add(programa);

            Paragraph cierre = new Paragraph(
                    "La institución expide el presente documento como reconocimiento de la culminación "
                    + "del programa señalado, conforme a la validación realizada por el personal autorizado.",
                    TEXTO
            );
            cierre.setAlignment(Element.ALIGN_CENTER);
            cierre.setLeading(18);
            documento.add(cierre);

            Paragraph fecha = new Paragraph(
                    "Fecha de culminación: " + inscripcion.getFechaCulminacion().format(FECHA),
                    TEXTO
            );
            fecha.setAlignment(Element.ALIGN_CENTER);
            fecha.setSpacingBefore(13);
            documento.add(fecha);

            Paragraph codigo = new Paragraph(
                    "Código de certificado: " + inscripcion.getCodigoCertificado(),
                    CODIGO
            );
            codigo.setAlignment(Element.ALIGN_CENTER);
            codigo.setSpacingBefore(7);
            documento.add(codigo);

            agregarFirmas(documento);
            documento.close();
            return salida.toByteArray();
        } catch (DocumentException | IOException ex) {
            throw new ExportException("No se pudo generar el certificado académico.", ex);
        }
    }

    private void dibujarMarco(PdfWriter escritor, Document documento) {
        PdfContentByte lienzo = escritor.getDirectContent();
        float ancho = documento.getPageSize().getWidth();
        float alto = documento.getPageSize().getHeight();

        lienzo.setLineWidth(3.2f);
        lienzo.setColorStroke(NAVY);
        lienzo.rectangle(22, 22, ancho - 44, alto - 44);
        lienzo.stroke();

        lienzo.setLineWidth(1f);
        lienzo.setColorStroke(GOLD);
        lienzo.rectangle(30, 30, ancho - 60, alto - 60);
        lienzo.stroke();

        lienzo.setLineWidth(1.3f);
        lienzo.setColorStroke(TEAL);
        lienzo.moveTo(180, alto - 105);
        lienzo.lineTo(ancho - 180, alto - 105);
        lienzo.stroke();
    }

    private void agregarLogo(Document documento) throws IOException, DocumentException {
        try (InputStream logo = LogoInstitucional.abrir()) {
            if (logo == null) {
                return;
            }
            Image imagen = Image.getInstance(logo.readAllBytes());
            imagen.scaleToFit(54, 54);
            imagen.setAlignment(Element.ALIGN_CENTER);
            documento.add(imagen);
        }
    }

    private void agregarFirmas(Document documento) throws DocumentException {
        PdfPTable firmas = new PdfPTable(new float[] {1, 1});
        firmas.setWidthPercentage(68);
        firmas.setHorizontalAlignment(Element.ALIGN_CENTER);
        firmas.setSpacingBefore(26);

        PdfPCell coordinacion = new PdfPCell(new Paragraph("Coordinación Académica", FIRMA));
        coordinacion.setBorder(0);
        coordinacion.setBorderWidthTop(0.8f);
        coordinacion.setBorderColorTop(TEAL);
        coordinacion.setHorizontalAlignment(Element.ALIGN_CENTER);
        coordinacion.setPaddingTop(7);

        PdfPCell direccion = new PdfPCell(new Paragraph("Dirección Institucional", FIRMA));
        direccion.setBorder(0);
        direccion.setBorderWidthTop(0.8f);
        direccion.setBorderColorTop(TEAL);
        direccion.setHorizontalAlignment(Element.ALIGN_CENTER);
        direccion.setPaddingTop(7);

        firmas.addCell(coordinacion);
        firmas.addCell(direccion);
        documento.add(firmas);
    }
}

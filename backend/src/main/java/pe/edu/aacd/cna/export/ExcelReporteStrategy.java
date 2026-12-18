package pe.edu.aacd.cna.export;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.time.format.DateTimeFormatter;
import java.util.List;

import org.apache.poi.ss.usermodel.BorderStyle;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.ClientAnchor;
import org.apache.poi.ss.usermodel.CreationHelper;
import org.apache.poi.ss.usermodel.Drawing;
import org.apache.poi.ss.usermodel.FillPatternType;
import org.apache.poi.ss.usermodel.HorizontalAlignment;
import org.apache.poi.ss.usermodel.IndexedColors;
import org.apache.poi.ss.usermodel.Picture;
import org.apache.poi.ss.usermodel.PrintSetup;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.VerticalAlignment;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.xssf.usermodel.XSSFCellStyle;
import org.apache.poi.xssf.usermodel.XSSFFont;
import org.apache.poi.xssf.usermodel.XSSFSheet;
import org.apache.poi.xssf.usermodel.XSSFColor;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Component;

import pe.edu.aacd.cna.dto.response.InscripcionResponse;
import pe.edu.aacd.cna.exception.ExportException;

@Component
public class ExcelReporteStrategy implements ReporteExportStrategy {

    private static final String[] COLUMNAS = {
            "Código", "Fecha de registro", "Estado de inscripción", "Etapa académica",
            "DNI", "Nombres", "Apellidos", "Celular", "Colegio de procedencia",
            "Programa de estudio", "Convocatoria", "Fecha de culminación", "Código certificado"
    };

    private static final DateTimeFormatter EMISION = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    @Override
    public String formato() {
        return "xlsx";
    }

    @Override
    public String contentType() {
        return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    }

    @Override
    public String nombreArchivo() {
        return "informe-academico-cna.xlsx";
    }

    @Override
    public byte[] exportar(List<InscripcionResponse> filas, ReporteMetadata metadata) {
        try (XSSFWorkbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            XSSFSheet sheet = workbook.createSheet("Registro académico");
            sheet.setTabColor(new XSSFColor(new byte[] {(byte) 196, (byte) 93, (byte) 67}, null));
            sheet.setDisplayGridlines(false);

            insertarLogo(workbook, sheet);
            escribirPortada(workbook, sheet, metadata, filas.size());

            CellStyle headerStyle = estiloEncabezado(workbook);
            CellStyle evenStyle = estiloFila(workbook, false);
            CellStyle oddStyle = estiloFila(workbook, true);
            CellStyle codeStyle = estiloCodigo(workbook);
            CellStyle pendingStyle = estiloEstado(workbook, new byte[] {(byte) 248, (byte) 238, (byte) 218},
                    new byte[] {(byte) 137, (byte) 103, (byte) 47});
            CellStyle progressStyle = estiloEstado(workbook, new byte[] {(byte) 236, (byte) 232, (byte) 240},
                    new byte[] {(byte) 104, (byte) 88, (byte) 121});
            CellStyle completeStyle = estiloEstado(workbook, new byte[] {(byte) 232, (byte) 239, (byte) 231},
                    new byte[] {(byte) 79, (byte) 109, (byte) 80});

            Row header = sheet.createRow(5);
            header.setHeightInPoints(30);
            for (int i = 0; i < COLUMNAS.length; i++) {
                Cell cell = header.createCell(i);
                cell.setCellValue(COLUMNAS[i]);
                cell.setCellStyle(headerStyle);
            }

            int rowIndex = 6;
            for (InscripcionResponse fila : filas) {
                Row row = sheet.createRow(rowIndex++);
                row.setHeightInPoints(25);
                String[] valores = valores(fila);
                for (int column = 0; column < valores.length; column++) {
                    Cell cell = row.createCell(column);
                    cell.setCellValue(valores[column]);
                    CellStyle style = rowIndex % 2 == 0 ? evenStyle : oddStyle;
                    if (column == 0) {
                        style = codeStyle;
                    } else if (column == 2 && "VERIFICADA".equals(fila.estado())) {
                        style = completeStyle;
                    } else if (column == 2 && "ANULADA".equals(fila.estado())) {
                        style = oddStyle;
                    } else if (column == 3 && "PENDIENTE".equals(fila.estadoAcademico())) {
                        style = pendingStyle;
                    } else if (column == 3 && "EN_CURSO".equals(fila.estadoAcademico())) {
                        style = progressStyle;
                    } else if (column == 3 && "CULMINADO".equals(fila.estadoAcademico())) {
                        style = completeStyle;
                    }
                    cell.setCellStyle(style);
                }
            }

            int ultimaFila = Math.max(5, rowIndex - 1);
            sheet.setAutoFilter(new CellRangeAddress(5, ultimaFila, 0, COLUMNAS.length - 1));
            sheet.createFreezePane(0, 6);

            int[] anchos = {18, 22, 23, 20, 14, 26, 26, 16, 36, 32, 20, 22, 26};
            for (int i = 0; i < anchos.length; i++) {
                sheet.setColumnWidth(i, anchos[i] * 256);
            }

            sheet.setFitToPage(true);
            PrintSetup setup = sheet.getPrintSetup();
            setup.setLandscape(true);
            setup.setPaperSize(PrintSetup.A3_PAPERSIZE);
            setup.setFitWidth((short) 1);
            setup.setFitHeight((short) 0);
            sheet.setRepeatingRows(new CellRangeAddress(5, 5, 0, COLUMNAS.length - 1));
            sheet.setMargin(Sheet.LeftMargin, .25);
            sheet.setMargin(Sheet.RightMargin, .25);
            sheet.setMargin(Sheet.TopMargin, .45);
            sheet.setMargin(Sheet.BottomMargin, .45);
            sheet.getFooter().setLeft("IESTP Andrés Avelino Cáceres Dorregaray · CNA");
            sheet.getFooter().setRight("Página &P de &N");

            workbook.write(out);
            return out.toByteArray();
        } catch (IOException ex) {
            throw new ExportException("No se pudo generar el informe Excel de inscripciones.", ex);
        }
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

    private void escribirPortada(Workbook workbook, Sheet sheet, ReporteMetadata metadata, int total) {
        CellStyle titleStyle = estiloTitulo(workbook);
        CellStyle subtitleStyle = estiloSubtitulo(workbook);
        CellStyle metaStyle = estiloMetadata(workbook);
        CellStyle noteStyle = estiloNota(workbook);

        sheet.addMergedRegion(new CellRangeAddress(0, 0, 1, COLUMNAS.length - 1));
        sheet.addMergedRegion(new CellRangeAddress(1, 1, 1, COLUMNAS.length - 1));
        sheet.addMergedRegion(new CellRangeAddress(2, 2, 1, COLUMNAS.length - 1));
        sheet.addMergedRegion(new CellRangeAddress(3, 3, 1, COLUMNAS.length - 1));

        Row institucion = sheet.createRow(0);
        institucion.setHeightInPoints(28);
        Cell institucionCell = institucion.createCell(1);
        institucionCell.setCellValue("IESTP “ANDRÉS AVELINO CÁCERES DORREGARAY”");
        institucionCell.setCellStyle(titleStyle);

        Row titulo = sheet.createRow(1);
        titulo.setHeightInPoints(32);
        Cell tituloCell = titulo.createCell(1);
        tituloCell.setCellValue("INFORME DE INSCRIPCIONES");
        tituloCell.setCellStyle(subtitleStyle);

        Row metadataRow = sheet.createRow(2);
        metadataRow.setHeightInPoints(23);
        Cell metadataCell = metadataRow.createCell(1);
        metadataCell.setCellValue(
                "CENTRO DE NIVELACIÓN ACADÉMICA  ·  Emitido: "
                        + metadata.emitido().format(EMISION)
                        + "  ·  Expedientes incluidos: " + total
        );
        metadataCell.setCellStyle(metaStyle);

        Row nota = sheet.createRow(3);
        nota.setHeightInPoints(25);
        Cell notaCell = nota.createCell(1);
        notaCell.setCellValue(
                "Nota: el registro de inscripción y la culminación académica son etapas distintas. "
                        + "El certificado se emite únicamente tras validar la culminación."
        );
        notaCell.setCellStyle(noteStyle);

        Row filtros = sheet.createRow(4);
        filtros.setHeightInPoints(21);
        Cell filtrosCell = filtros.createCell(1);
        filtrosCell.setCellValue("FILTROS APLICADOS: " + metadata.filtros());
        filtrosCell.setCellStyle(metaStyle);
    }

    private CellStyle estiloTitulo(Workbook workbook) {
        XSSFFont font = (XSSFFont) workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 11);
        font.setColor(new XSSFColor(new byte[] {(byte) 48, (byte) 37, (byte) 43}, null));
        font.setFontName("Georgia");
        CellStyle style = workbook.createCellStyle();
        style.setFont(font);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        return style;
    }

    private CellStyle estiloSubtitulo(Workbook workbook) {
        XSSFFont font = (XSSFFont) workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 20);
        font.setColor(new XSSFColor(new byte[] {(byte) 196, (byte) 93, (byte) 67}, null));
        font.setFontName("Georgia");
        CellStyle style = workbook.createCellStyle();
        style.setFont(font);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        return style;
    }

    private CellStyle estiloMetadata(Workbook workbook) {
        XSSFFont font = (XSSFFont) workbook.createFont();
        font.setFontHeightInPoints((short) 9);
        font.setColor(new XSSFColor(new byte[] {(byte) 125, (byte) 112, (byte) 101}, null));
        CellStyle style = workbook.createCellStyle();
        style.setFont(font);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        return style;
    }

    private CellStyle estiloNota(Workbook workbook) {
        XSSFFont font = (XSSFFont) workbook.createFont();
        font.setFontHeightInPoints((short) 9);
        font.setItalic(true);
        font.setColor(new XSSFColor(new byte[] {(byte) 94, (byte) 105, (byte) 70}, null));
        CellStyle style = workbook.createCellStyle();
        style.setFont(font);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        return style;
    }

    private CellStyle estiloEncabezado(Workbook workbook) {
        XSSFFont font = (XSSFFont) workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 9);
        font.setColor(IndexedColors.WHITE.getIndex());

        XSSFCellStyle style = (XSSFCellStyle) workbook.createCellStyle();
        style.setFont(font);
        style.setFillForegroundColor(new XSSFColor(new byte[] {(byte) 48, (byte) 37, (byte) 43}, null));
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        style.setAlignment(HorizontalAlignment.LEFT);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        style.setBorderBottom(BorderStyle.MEDIUM);
        style.setBottomBorderColor(new XSSFColor(new byte[] {(byte) 196, (byte) 93, (byte) 67}, null));
        style.setWrapText(true);
        return style;
    }

    private CellStyle estiloFila(Workbook workbook, boolean alterna) {
        XSSFCellStyle style = (XSSFCellStyle) workbook.createCellStyle();
        style.setFillForegroundColor(new XSSFColor(
                alterna
                        ? new byte[] {(byte) 246, (byte) 240, (byte) 232}
                        : new byte[] {(byte) 251, (byte) 248, (byte) 242}, null
        ));
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        style.setBorderBottom(BorderStyle.HAIR);
        style.setBottomBorderColor(new XSSFColor(new byte[] {(byte) 230, (byte) 222, (byte) 211}, null));
        XSSFFont font = (XSSFFont) workbook.createFont();
        font.setFontHeightInPoints((short) 9);
        font.setColor(new XSSFColor(new byte[] {(byte) 73, (byte) 59, (byte) 54}, null));
        style.setFont(font);
        return style;
    }

    private CellStyle estiloCodigo(Workbook workbook) {
        XSSFCellStyle style = (XSSFCellStyle) estiloFila(workbook, false);
        XSSFFont font = (XSSFFont) workbook.createFont();
        font.setBold(true);
        font.setFontName("Space Mono");
        font.setFontHeightInPoints((short) 9);
        font.setColor(new XSSFColor(new byte[] {(byte) 173, (byte) 78, (byte) 57}, null));
        style.setFont(font);
        return style;
    }

    private CellStyle estiloEstado(Workbook workbook, byte[] fondo, byte[] texto) {
        XSSFCellStyle style = (XSSFCellStyle) estiloFila(workbook, false);
        style.setFillForegroundColor(new XSSFColor(fondo, null));
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        style.setAlignment(HorizontalAlignment.CENTER);
        XSSFFont font = (XSSFFont) workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 8);
        font.setColor(new XSSFColor(texto, null));
        style.setFont(font);
        return style;
    }

    private void insertarLogo(Workbook workbook, Sheet sheet) {
        try (InputStream input = LogoInstitucional.abrir()) {
            if (input == null) {
                return;
            }
            byte[] bytes = input.readAllBytes();
            int picture = workbook.addPicture(bytes, Workbook.PICTURE_TYPE_PNG);
            Drawing<?> drawing = sheet.createDrawingPatriarch();
            CreationHelper helper = workbook.getCreationHelper();
            ClientAnchor anchor = helper.createClientAnchor();
            anchor.setCol1(0);
            anchor.setRow1(0);
            anchor.setCol2(1);
            anchor.setRow2(4);
            Picture logo = drawing.createPicture(anchor, picture);
            logo.resize(0.92);
        } catch (IOException ex) {
            throw new ExportException("No se pudo incorporar el emblema institucional al Excel.", ex);
        }
    }
}

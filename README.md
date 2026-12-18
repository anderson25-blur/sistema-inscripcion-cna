# Plataforma web CNA — IESTP “Andrés Avelino Cáceres Dorregaray”

## Identidad visual del sistema

La interfaz utiliza una identidad editorial propia, diferenciada del portal anterior:
- Grafito y ciruela oscuro: estructura y navegación administrativa.
- Terracota: acciones principales, indicadores y énfasis visual.
- Marfil: superficies, fondos y áreas de lectura.
- Verde oliva: estados positivos y elementos de seguimiento.
- Tipografías: Fraunces para títulos, DM Sans para interfaz y Space Mono para códigos y datos numéricos.

El entorno administrativo incorpora navegación lateral, barra superior, resumen con indicadores, gráficos, tablas con filtros, formularios modales y estados visuales diferenciados. Las ilustraciones de campus, acceso, estados vacíos y acceso restringido forman parte del mismo lenguaje gráfico.

## Informes y documentos descargables

- El informe PDF de inscripciones se genera en A3 horizontal, con encabezado institucional, fecha de emisión, filtros, recuento de expedientes, tabla de datos y pie de página.
- El informe Excel incorpora identificación institucional, metadatos, nota académica, filtros automáticos, encabezados inmovilizados, estilos alternos y formatos diferenciados para estados.
- El certificado académico es un documento independiente del registro de inscripción y solo se habilita después de validar la culminación del programa.

## Regla del ciclo académico

La inscripción pública genera únicamente un código de registro. La ficha inicia en estado académico PENDIENTE. El administrador inicia el programa (EN_CURSO) cuando la inscripción está verificada y registra CULMINADO después de comprobar la finalización. Solo entonces se asigna el código de certificado y se habilita el PDF.

El backend aplica estas reglas y restringe las operaciones de inicio, culminación y emisión al rol ROLE_ADMIN.

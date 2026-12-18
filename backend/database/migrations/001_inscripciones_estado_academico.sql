-- CNA: ampliar inscripciones para el seguimiento academico y certificados.
-- Ejecutar una sola vez sobre la base TiDB Cloud, despues de realizar un respaldo.
-- Antes de ejecutar, comprobar que los tres campos no existan todavia.
-- Si alguno ya existe, adaptar el ALTER TABLE y no volver a agregar ese campo.

SELECT
    COLUMN_NAME
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'inscripciones'
  AND COLUMN_NAME IN ('estado_academico', 'fecha_culminacion', 'codigo_certificado');

ALTER TABLE inscripciones
    ADD COLUMN estado_academico VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE',
    ADD COLUMN fecha_culminacion DATE NULL,
    ADD COLUMN codigo_certificado VARCHAR(40) NULL;

CREATE UNIQUE INDEX uk_inscripciones_codigo_certificado
    ON inscripciones (codigo_certificado);

-- Verificacion posterior: deben aparecer los tres campos y el indice unico.
SELECT
    COLUMN_NAME,
    COLUMN_TYPE,
    IS_NULLABLE,
    COLUMN_DEFAULT
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'inscripciones'
  AND COLUMN_NAME IN ('estado_academico', 'fecha_culminacion', 'codigo_certificado')
ORDER BY ORDINAL_POSITION;

SHOW INDEX FROM inscripciones
WHERE Key_name = 'uk_inscripciones_codigo_certificado';

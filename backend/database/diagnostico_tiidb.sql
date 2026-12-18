-- Diagnostico de solo lectura para el sistema CNA en TiDB Cloud.
-- No muestra hashes de contrasena, tokens ni secretos.

SELECT
    DATABASE() AS base_datos,
    UTC_TIMESTAMP() AS hora_utc,
    DATE(UTC_TIMESTAMP() - INTERVAL 5 HOUR) AS fecha_peru;

SELECT COUNT(*) AS programas_activos
FROM programas_estudio
WHERE estado = 1;

SELECT
    id,
    nombre,
    estado,
    fecha_inicio,
    fecha_fin,
    CASE
        WHEN estado = 'ACTIVA'
         AND fecha_inicio <= DATE(UTC_TIMESTAMP() - INTERVAL 5 HOUR)
         AND fecha_fin >= DATE(UTC_TIMESTAMP() - INTERVAL 5 HOUR)
        THEN 'DISPONIBLE'
        ELSE 'NO_DISPONIBLE'
    END AS disponibilidad
FROM convocatorias
ORDER BY fecha_inicio DESC;

SELECT
    COUNT(*) AS administradores_activos
FROM usuarios
WHERE rol = 'ROLE_ADMIN'
  AND estado = 1;

SELECT usuario, rol, estado
FROM usuarios
WHERE rol = 'ROLE_ADMIN'
ORDER BY usuario;

SELECT
    COLUMN_NAME,
    COLUMN_TYPE,
    IS_NULLABLE,
    COLUMN_DEFAULT
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'inscripciones'
ORDER BY ORDINAL_POSITION;

SELECT COUNT(*) AS colegios_registrados
FROM colegios_procedencia;

# Sistema Web CNA — IESTP “Andrés Avelino Cáceres Dorregaray”

## Alcance

Aplicación web para el registro público de postulantes y la administración institucional del Centro de Nivelación Académica. El frontend React se compila y se integra en el backend Spring Boot; la aplicación usa una base de datos compatible con MySQL (TiDB Cloud).

## Diagnóstico de disponibilidad

El código público depende de tres datos de operación:

- Al menos un programa activo en la tabla programas_estudio.
- Una convocatoria con estado ACTIVA y fechas que incluyan la fecha actual de Perú.
- Una conexión operativa con la base de datos.

La página de inscripción no permite confirmar el envío cuando no hay programas o convocatoria vigente. Esa restricción es intencional: evita registrar una ficha sin una oferta académica válida.

La carga inicial de programas, convocatoria y catálogo de colegios está implementada en DataInitializer y ColegioCatalogLoader, pero se encuentra desactivada por defecto. Para poblar un entorno vacío se debe habilitar APP_INITIALIZATION_ENABLED durante la preparación del entorno. La inicialización es idempotente respecto a los nombres de los programas y a la convocatoria CNA 2026-I; no reactiva convocatorias cerradas deliberadamente.

La consulta automática de identidad requiere RENIEC_API_URL con el marcador {dni} y RENIEC_API_TOKEN. Cuando el proveedor no está configurado o no responde, el formulario permite completar nombres y apellidos manualmente. El DNI peruano debe contener ocho dígitos; el celular debe tener nueve dígitos e iniciar con 9.

## Acceso administrativo seguro

La rama de rediseño no crea una cuenta administrativa con una contraseña fija. El administrador inicial se crea o recupera únicamente cuando el bootstrap se habilita con variables de entorno.

Variables:

- APP_BOOTSTRAP_ADMIN_ENABLED=true
- APP_BOOTSTRAP_ADMIN_USERNAME=usuario administrador elegido
- APP_BOOTSTRAP_ADMIN_PASSWORD=secreto único de al menos 12 caracteres y como máximo 72 bytes UTF-8
- APP_BOOTSTRAP_ADMIN_ROTATE_PASSWORD=false

Si no existe ningún administrador activo, el proceso crea la cuenta indicada y almacena la contraseña mediante BCrypt. Si la cuenta indicada ya existe y tiene ROLE_ADMIN, no cambia su contraseña salvo que APP_BOOTSTRAP_ADMIN_ROTATE_PASSWORD=true. Si existe otro administrador activo con un nombre diferente, el proceso se detiene para evitar crear una segunda cuenta privilegiada.

Para recuperar una cuenta existente, primero consulte el nombre de usuario administrador con el script de diagnóstico. Configure el nombre exacto, una contraseña nueva segura y APP_BOOTSTRAP_ADMIN_ROTATE_PASSWORD=true durante una única ejecución. Después de validar el acceso, desactive APP_BOOTSTRAP_ADMIN_ENABLED y APP_BOOTSTRAP_ADMIN_ROTATE_PASSWORD. No guarde contraseñas en Git, README, tickets ni registros.

## Preparación de la base de datos

La configuración de Hibernate usa ddl-auto=none para no alterar el esquema de producción automáticamente.

Antes de desplegar la versión que incorpora el seguimiento académico, haga un respaldo de TiDB Cloud y revise las columnas de la tabla inscripciones. La migración SQL que añade estado_academico, fecha_culminacion y codigo_certificado está en:

backend/database/migrations/001_inscripciones_estado_academico.sql

Ejecute la migración una sola vez y solo si los tres campos no existen. El script incluye consultas previas y posteriores de verificación. También crea el índice único del código de certificado.

Para revisar el estado de los catálogos, convocatoria, administradores y columnas sin modificar datos, ejecute:

backend/database/diagnostico_tiidb.sql

No se debe ejecutar el archivo de diagnóstico con una cuenta que tenga permisos de escritura como requisito; sus consultas son de solo lectura.

## Variables de entorno

Además de las variables incluidas en .env.example, el entorno debe configurar DB_URL, DB_USERNAME, DB_PASSWORD y JWT_SECRET. La clave JWT debe ser única por entorno y tener al menos 32 bytes. No reutilice claves de desarrollo en Azure.

Para poblar datos iniciales en un entorno preparado:

1. Configure APP_INITIALIZATION_ENABLED=true.
2. Configure las variables de bootstrap del administrador.
3. Inicie el backend y compruebe los registros de inicialización.
4. Verifique GET /api/public/programas y GET /api/public/convocatoria.
5. Ingrese al panel con la cuenta creada.
6. Desactive APP_BOOTSTRAP_ADMIN_ENABLED y la rotación de contraseña. Una vez completada la carga inicial, APP_INITIALIZATION_ENABLED puede volver a false.

En Azure App Service estas variables se configuran en la sección de configuración de la aplicación; no deben incorporarse al workflow ni al repositorio. Si ya existe una convocatoria cerrada o vencida, revise su vigencia y actualícela desde el módulo administrativo en vez de reactivarla de forma automática.

## Ejecución local

Requisitos: Java 17, Maven, Node.js 22 y una base MySQL/TiDB de desarrollo.

1. Copie .env.example a .env y complete valores locales.
2. Prepare el esquema de la base de datos.
3. Ejecute el backend desde backend con Maven.
4. Ejecute npm ci y npm run dev desde frontend.
5. Abra el frontend en el puerto 5173.

Validaciones de CI:

- Frontend: npm ci y npm run build.
- Backend: mvn -B -f backend/pom.xml -Djava.version=17 clean verify.

El workflow “Validar y compilar CNA” valida el código y conserva el JAR como artefacto. La publicación en Azure es manual y requiere activar explícitamente deploy_to_azure=true.

## Seguridad y límites operativos

- No se crean credenciales predeterminadas ni cuentas administrativas con contraseñas fijas.
- Las contraseñas de usuario se almacenan con BCrypt.
- Las rutas /api/admin/** requieren JWT y el rol adecuado.
- Las consultas públicas de inscripción no requieren autenticación, pero sí validan campos y reglas de negocio.
- No se ejecutan migraciones ni escrituras sobre TiDB desde GitHub Actions.
- El éxito de una compilación no acredita por sí solo que TiDB, las variables de entorno o el proveedor de identidad estén disponibles.

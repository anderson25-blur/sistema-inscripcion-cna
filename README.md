# Sistema Web de Inscripción y Registro de Postulantes al CNA — IESTP "Andrés Avelino Cáceres Dorregaray"

Aplicación web para inscribir postulantes al Centro de Nivelación Académica del IESTP "Andrés Avelino Cáceres Dorregaray". La ficha pública consulta la identidad por DNI y el panel administrativo gestiona inscripciones, programas, convocatorias y usuarios según el rol.

**Aplicación desplegada:** <https://app-cna-c5e477.azurewebsites.net>

## Stack tecnológico

- **Frontend:** React 18 y Vite, en JavaScript, con Tailwind CSS.
- **Backend:** Java 17 en Azure y Java 21 en local, Spring Boot 3.4.
- **Arquitectura:** capas (`controller`, `service`, `repository`, `entity`) y principios SOLID. La exportación a Excel y PDF usa Strategy.
- **Base de datos:** MySQL 8.
- **Seguridad:** Spring Security, JWT, BCrypt y RBAC (`ROLE_ADMIN`, `ROLE_OPERADOR`, `ROLE_CONSULTA`).
- **Identidad:** API RENIEC a través de Decolecta. La URL y el token solo se leen de variables de entorno.

## Estructura

| Carpeta | Contenido |
| --- | --- |
| `backend/` | API Spring Boot, seguridad, reportes y pruebas. |
| `frontend/` | Ficha pública y panel administrativo. |
| `docs/` | Entregables: requerimientos, diagramas, modelo, manuales y plan de pruebas. |

## Ejecución local

1. Cree la base `cna_inscripciones` en MySQL 8. El comando de Docker está en `docs/manual_tecnico.md`.
2. Copie la plantilla y complete los valores reales. No suba ese archivo al repositorio.

```bash
cp .env.example .env
```

3. Cargue las variables y arranque el backend:

```bash
set -a && source .env && set +a
cd backend && mvn spring-boot:run
```

4. En otra terminal, arranque el frontend:

```bash
cd frontend && npm install && npm run dev
```

5. Abra `http://localhost:5173`. Vite reenvía `/api` al puerto 8080.

`.env.example` solo trae marcadores. `RENIEC_API_TOKEN`, `DB_PASSWORD` y `JWT_SECRET` se definen en el entorno, nunca en el código.

## Verificación

```bash
cd backend && mvn test && mvn clean package -DskipTests
cd frontend && npm install && npm run build
```

## Entregables en `docs/`

| N.º | Entregable | Archivo |
| --- | --- | --- |
| 1 | Requerimientos RF01–RF06 | `docs/requerimientos.md` |
| 2 | Casos de uso | `docs/casos_de_uso.mmd` |
| 3 | Diagrama de clases | `docs/diagrama_clases.mmd` |
| 4 | Arquitectura en capas | `docs/arquitectura_capas.mmd` |
| 5 | Modelo entidad-relación | `docs/modelo_er.mmd` |
| 6 | Aplicación web | `frontend/` |
| 7 | API en capas, SOLID y exportación | `backend/` |
| 8 | RBAC y protección contra inyección SQL | `backend/src/main/java/pe/edu/aacd/cna/security/`, `InscripcionSpecification`, `frontend/src/config/rolePermissions.js` |
| 9 | DDL MySQL 8 y datos iniciales | `docs/schema_mysql.sql` |
| 10 | Manual técnico y manual de usuario | `docs/manual_tecnico.md`, `docs/manual_usuario.md` |
| 11 | Plan de pruebas funcionales | `docs/plan_pruebas_funcionales.md` |
| 12 | Construcción verificada | `mvn test`, `mvn package` y `npm run build` |

El despliegue en Azure, la conexión y los comandos para detener o reanudar los recursos están en la sección 12 de `docs/manual_tecnico.md`.

## Catálogo de colegios de procedencia

El formulario busca colegios mientras el postulante escribe (mínimo 3 letras, sin distinguir tildes ni mayúsculas). El endpoint es `GET /api/public/colegios?q=jorge`.

El catálogo se carga desde `backend/src/main/resources/colegios/colegios.csv` solo si la tabla está vacía. El archivo incluido son datos de ejemplo. Para usar el padrón oficial, descargue el listado de instituciones educativas del MINEDU desde datosabiertos.gob.pe, conviértalo al formato `codigo_modular;nombre;distrito;gestion` (cabecera en la primera línea, separador `;`, codificación UTF-8) y apunte la variable `COLEGIOS_CSV` a ese archivo.

## Logo institucional en PDF y Excel

Las exportaciones usan el logo del instituto. Para usar el logo oficial, indique la ruta del archivo PNG en la variable de entorno `LOGO_INSTITUCION` (por ejemplo `C:\imagenes\logo-iestp.png`), o copie el archivo como `backend/src/main/resources/images/logo-institucion.png`. Si no existe ninguno, se usa el logo de respaldo del CNA.

## Cargar el padrón oficial de colegios (MINEDU)

1. Descargue el padrón de instituciones educativas en datosabiertos.gob.pe y guárdelo como CSV.
2. Desde la carpeta `backend`, ejecute `.\scripts\convertir-padron-minedu.ps1 -Origen "RUTA\padron.csv"`. Por defecto conserva solo secundaria, sin duplicados.
3. Vacíe la tabla de colegios y reinicie el backend:
   `docker exec cna-mysql mysql -ucna -pcna123 cna_inscripciones -e "TRUNCATE TABLE colegios_procedencia;"`

Plataforma Web de Gestión de Inscripciones y Admisión al Centro de Nivelación Académica (CNA)
Instituto de Educación Superior Tecnológico Público “Andrés Avelino Cáceres Dorregaray”

1. Descripción general del proyecto
El proyecto consiste en desarrollar una plataforma web para automatizar el proceso de inscripción, registro y administración de aspirantes al Centro de Nivelación Académica (CNA) del IESTP “Andrés Avelino Cáceres Dorregaray”.

El sistema permitirá que los postulantes realicen su registro mediante un formulario digital, validando previamente sus datos personales a través del número de DNI y un servicio externo de consulta de identidad. Al finalizar, el postulante recibirá un código de registro; esta confirmación no constituye un certificado académico ni acredita la culminación del programa.

Asimismo, contará con un módulo administrativo desde el cual el personal autorizado podrá supervisar las inscripciones, administrar las carreras o programas académicos, gestionar convocatorias y controlar los accesos de los usuarios.

2. Tecnologías y herramientas utilizadas
La solución estará construida con tecnologías modernas que permitan garantizar un funcionamiento estable, seguro y escalable.

Componente Tecnología

Interfaz web React 18 

Herramienta de desarrollo Vite

Lenguaje frontend JavaScript

Estilos Tailwind CSS

Backend Java 17 / Java 21

Framework Spring Boot 3.4

Base de datos MySQL 8

Autenticación Spring Security y JWT

Protección de contraseñas BCrypt

Control de permisos RBAC

Consulta de identidad Decolecta - RENIEC

Exportación de documentos Excel y PDF

3. Organización del sistema
El proyecto se encuentra dividido en tres módulos principales:

Backend: contiene los servicios REST, controladores, lógica de negocio, acceso a datos, validaciones, seguridad y generación de reportes.

Frontend: comprende el formulario de inscripción para postulantes y el entorno administrativo para la gestión institucional.

Documentación: almacena los diagramas, especificaciones funcionales, modelo de datos, manuales y documentación de pruebas.

La arquitectura del backend sigue una separación por responsabilidades, utilizando las capas Controller, Service, Repository y Entity, aplicando principios SOLID para facilitar el mantenimiento y la ampliación del sistema.

4. Funcionalidades principales
4.1. Módulo de inscripción pública
Registro digital de nuevos postulantes.

Validación de identidad mediante DNI.

Consulta de información personal mediante el servicio RENIEC.

Selección del programa académico y convocatoria disponible.

Búsqueda dinámica de instituciones educativas de procedencia.

Registro y almacenamiento de información en MySQL.

4.2. Seguimiento académico y certificación
Cada ficha mantiene dos estados independientes:

- Estado de inscripción: REGISTRADA, VERIFICADA o ANULADA.
- Estado académico: PENDIENTE, EN_CURSO o CULMINADO.

El registro público inicia siempre con el estado académico PENDIENTE. El personal administrador puede iniciar el programa cuando la inscripción se encuentre VERIFICADA. Después de verificar la culminación, el administrador registra la etapa CULMINADO y el sistema asigna un código único de certificado.

La descarga del certificado académico se habilita exclusivamente después de la culminación validada. El backend vuelve a verificar esta condición y restringe las operaciones de inicio, culminación y emisión al rol ADMIN.

Endpoints administrativos del proceso académico:
- PATCH /api/admin/inscripciones/{id}/iniciar-programa
- PATCH /api/admin/inscripciones/{id}/culminar
- GET /api/admin/inscripciones/{id}/certificado

4.3. Módulo administrativo
Visualización y administración de postulantes inscritos.

Gestión de programas académicos.

Creación y administración de convocatorias.

Administración de cuentas de usuario.

Consulta de información estadística.

Generación de reportes en Excel y PDF.

4.4. Administración de permisos
El acceso a las funcionalidades estará condicionado por el perfil asignado a cada usuario.

Rol Permisos

ROLE_ADMIN Acceso completo a la administración.

ROLE_OPERADOR Registro y gestión de inscripciones.

ROLE_CONSULTA Visualización y consulta de información.

5. Configuración del entorno de desarrollo
Para ejecutar el proyecto localmente se requiere:

Java JDK. Maven.

Node.js y npm.

MySQL 8. Git.

Un editor de código como Visual Studio Code o IntelliJ IDEA.

Preparación de la base de datos
Crear una base de datos denominada cna_inscripciones en MySQL 8.

Configuración de variables de entorno
Copiar el archivo de configuración de ejemplo:


bash
cp .env.example .env
Completar las variables con los valores correspondientes. Las credenciales y claves de seguridad deben permanecer fuera del código fuente.

Entre las variables principales se encuentran:

DB_PASSWORD

JWT_SECRET

RENIEC_API_TOKEN

LOGO_INSTITUCION

COLEGIOS_CSV

Iniciar el servidor backend

bash
set -a && source .env && set +a
cd backend
mvn spring-boot:run
Iniciar la aplicación frontend
En una segunda terminal:


bash
cd frontend
npm install
npm run dev
Finalmente, ingresar desde el navegador a:

http://localhost:5173

La aplicación utiliza Vite para redirigir las solicitudes /api hacia el servidor Spring Boot, que funciona en el puerto 8080.

6. Seguridad y protección de información
La plataforma incorpora mecanismos de protección para garantizar la confidencialidad e integridad de los datos registrados.

Entre las medidas implementadas destacan:

Autenticación mediante tokens JWT.

Encriptación de contraseñas utilizando BCrypt.

Restricción de funcionalidades según roles.

Protección de endpoints mediante Spring Security.

Consultas parametrizadas y especificaciones dinámicas para prevenir inyección SQL.

Uso de variables de entorno para proteger credenciales y claves privadas.

Validación de información recibida desde los formularios.

7. Catálogo de instituciones educativas
El sistema incorpora un buscador de colegios de procedencia que facilita el llenado del formulario de inscripción.

Su funcionamiento permite:

Buscar instituciones mientras se escribe el nombre.

Iniciar la búsqueda con un mínimo de tres caracteres.

Ignorar diferencias entre mayúsculas, minúsculas y tildes.

Mostrar coincidencias mediante un servicio REST.

El endpoint utilizado es:


http
GET /api/public/colegios?q=jorge
Los registros se obtienen inicialmente desde un archivo CSV ubicado en:


text
backend/src/main/resources/colegios/colegios.csv
Para trabajar con información oficial, se puede descargar el padrón de instituciones educativas del MINEDU desde el portal de datos abiertos del Estado peruano y adaptarlo al siguiente formato:


text
codigo_modular;nombre;distrito;gestion
El archivo debe estar codificado en UTF-8 y utilizar el punto y coma como separador.

8. Generación de reportes institucionales
La plataforma permite descargar información de los postulantes en formatos Excel y PDF.

Para desarrollar esta funcionalidad se utiliza el patrón de diseño Strategy, permitiendo separar los mecanismos de exportación y facilitar la incorporación de nuevos formatos.

Los documentos generados pueden incorporar el logotipo institucional mediante la variable LOGO_INSTITUCION. En caso de no encontrarse una imagen oficial, se utilizará una imagen alternativa del CNA.

9. Documentación y productos entregables
La carpeta docs/ reúne los documentos técnicos y funcionales elaborados durante el desarrollo.

N.º

Producto Ubicación 1

Especificación de requisitos funcionales

docs/requerimientos.md 2

Modelado de casos de uso

docs/casos_de_uso.mmd 3

Diagrama de clases del sistema

docs/diagrama_clases.mmd 4

Diseño de arquitectura

docs/arquitectura_capas.mmd 5

Diagrama entidad-relación

docs/modelo_er.mmd 6

Aplicación web

frontend/ 7

Servicios REST y lógica empresarial

backend/ 8

Implementación de seguridad y roles

backend/src/main/java/pe/edu/aacd/cna/security/ 9

Estructura y registros iniciales de MySQL

docs/schema_mysql.sql 10

Guías de instalación y utilización

docs/manual_tecnico.md, docs/manual_usuario.md 11

Casos y procedimientos de prueba

docs/plan_pruebas_funcionales.md 12

Verificación de compilación

Maven y npm

10. Pruebas y validación del proyecto
Antes de considerar terminada la aplicación, se deben ejecutar pruebas para comprobar el correcto funcionamiento de sus componentes.

Backend:


bash
cd backend
mvn test
mvn clean package -DskipTests
Frontend:


bash
cd frontend
npm install
npm run build
Estas verificaciones permiten identificar errores en las pruebas automatizadas, comprobar la compilación del backend y validar la generación de la versión de producción del frontend.

11. Incorporación del padrón oficial del MINEDU
Para reemplazar los datos demostrativos por información oficial de instituciones educativas, se seguirá este procedimiento:

Descargar el padrón educativo desde el portal nacional de datos abiertos.

Guardar el documento en formato CSV.

Ejecutar el conversor disponible en la carpeta de scripts del backend.


powershell
.\scripts\convertir-padron-minedu.ps1 -Origen "RUTA\padron.csv"
Comprobar que el archivo resultante tenga los campos requeridos.

Limpiar los registros anteriores de la tabla de colegios.

Reiniciar el servicio backend para cargar el nuevo catálogo.

El procesamiento contempla conservar únicamente las instituciones correspondientes al nivel secundario y eliminar registros duplicados.

12. Implementación y despliegue en Azure
El sistema contempla su implementación en Microsoft Azure, donde se alojará el backend y se configurarán los recursos necesarios para su funcionamiento.

La configuración del despliegue, los parámetros de conexión, así como los procedimientos para detener, iniciar o reanudar los servicios, se encuentran descritos en el manual técnico del proyecto.

Documento de referencia: docs/manual_tecnico.md.


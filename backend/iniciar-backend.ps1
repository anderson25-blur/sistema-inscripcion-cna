# Arranca el backend en local con las variables de entorno necesarias.
# Uso (desde la carpeta backend):  .\iniciar-backend.ps1
# Requiere la URL de RENIEC de su proveedor y su token. No hay datos simulados.

$env:DB_URL = "jdbc:mysql://localhost:3306/cna_inscripciones?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=America/Lima&characterEncoding=UTF-8"
$env:DB_USERNAME = "cna"
$env:DB_PASSWORD = "cna123"
$env:JWT_SECRET = "cambia-esta-cadena-por-una-aleatoria-de-mas-de-32-caracteres"

Write-Host ""
Write-Host "URL de RENIEC de su proveedor. Debe incluir {dni}."
Write-Host "Ejemplo: https://api.decolecta.com/v1/reniec/dni?numero={dni}"
$url = (Read-Host "URL").Trim()
if (-not $url.Contains("{dni}")) {
    Write-Host "ERROR: la URL debe incluir {dni}. No se inicia el backend." -ForegroundColor Red
    exit 1
}

$token = (Read-Host "Token de RENIEC").Trim()
if ($token -eq "") {
    Write-Host "ERROR: el token es obligatorio. No se inicia el backend." -ForegroundColor Red
    exit 1
}

$env:RENIEC_API_URL = $url
$env:RENIEC_API_TOKEN = $token

docker start cna-mysql | Out-Null
mvn spring-boot:run

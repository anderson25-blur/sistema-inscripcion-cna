# Convierte el padrón de instituciones educativas del MINEDU al catálogo del sistema.
# Formato de salida: codigo_modular;nombre;distrito;gestion
# Uso (desde la carpeta backend):
#   .\scripts\convertir-padron-minedu.ps1 -Origen "C:\Descargas\padron_iiee.csv"
# Por defecto solo conserva colegios de secundaria, sin duplicados por código.

param(
    [Parameter(Mandatory = $true)] [string] $Origen,
    [string] $Destino = "$PSScriptRoot\..\src\main\resources\colegios\colegios.csv",
    [switch] $TodosLosNiveles
)

function Buscar-Columna($columnas, $candidatas) {
    foreach ($c in $candidatas) {
        $hallada = $columnas | Where-Object { $_ -ieq $c } | Select-Object -First 1
        if ($hallada) { return $hallada }
    }
    return $null
}

$cabecera = Get-Content -Path $Origen -TotalCount 1 -Encoding UTF8
$separador = if (($cabecera -split ';').Count -gt ($cabecera -split ',').Count) { ';' } else { ',' }
$filas = Import-Csv -Path $Origen -Delimiter $separador -Encoding UTF8
$columnas = $filas[0].PSObject.Properties.Name

$colNombre   = Buscar-Columna $columnas @('nombre_ie', 'NOMBRE_IE', 'nombre', 'NOMBRE')
$colCodigo   = Buscar-Columna $columnas @('cod_mod', 'COD_MOD', 'codigo_modular', 'CODIGO_MODULAR')
$colDistrito = Buscar-Columna $columnas @('d_dist', 'D_DIST', 'distrito', 'DISTRITO')
$colGestion  = Buscar-Columna $columnas @('d_gestion', 'D_GESTION', 'gestion', 'GESTION')
$colNivel    = Buscar-Columna $columnas @('d_niv_mod', 'D_NIV_MOD', 'nivel', 'NIVEL')

if (-not $colNombre) {
    Write-Host "No encuentro la columna del nombre. Columnas del archivo:" -ForegroundColor Red
    Write-Host ($columnas -join ', ')
    exit 1
}

$seleccion = $filas
if ($colNivel -and -not $TodosLosNiveles) {
    $seleccion = $filas | Where-Object { $_.$colNivel -match 'Secundaria' }
}
if ($colCodigo) {
    $seleccion = $seleccion | Sort-Object -Property $colCodigo -Unique
}

$lineas = New-Object System.Collections.Generic.List[string]
$lineas.Add('codigo_modular;nombre;distrito;gestion')
foreach ($f in $seleccion) {
    $nombre = ([string]$f.$colNombre -replace ';', ' ').Trim().ToUpperInvariant()
    if ($nombre -eq '') { continue }
    $codigo   = if ($colCodigo)   { ([string]$f.$colCodigo -replace ';', ' ').Trim() }   else { '' }
    $distrito = if ($colDistrito) { ([string]$f.$colDistrito -replace ';', ' ').Trim() } else { '' }
    $gestion  = if ($colGestion)  { ([string]$f.$colGestion -replace ';', ' ').Trim() }  else { '' }
    $lineas.Add("$codigo;$nombre;$distrito;$gestion")
}

$lineas | Set-Content -Path $Destino -Encoding UTF8
Write-Host "Colegios exportados: $($lineas.Count - 1)" -ForegroundColor Green
Write-Host "Archivo generado: $Destino"
Write-Host "Siguiente paso: vaciar la tabla (TRUNCATE) y reiniciar el backend para cargar el nuevo catálogo."

# sync-opencode-storage.ps1
# Mueve la carpeta de sesiones de opencode (~/.local/share/opencode/storage)
# a una carpeta dentro de OneDrive y crea un "directory junction" (symlink
# de Windows) para que opencode siga funcionando igual pero los datos
# queden sincronizados entre equipos.
#
# Idempotente: se puede ejecutar varias veces sin romper nada.
# Funciona tanto en el primer equipo (con sesiones) como en el segundo (vacio).
#
# Uso:
#   powershell -ExecutionPolicy Bypass -File .\scripts\sync-opencode-storage.ps1
#   o doble clic desde el Explorador de Windows (si la ejecucion de scripts esta habilitada).

[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'

# --- Rutas ----------------------------------------------------------------
$userProfile     = $env:USERPROFILE
$storagePath     = Join-Path $userProfile '.local\share\opencode\storage'
$opencodePath    = Join-Path $userProfile '.local\share\opencode'

# OneDrive puede llamarse "OneDrive", "OneDrive - Personal", "OneDrive - Empresa", etc.
$oneDriveRoot    = $null
$oneDriveCandidates = @('OneDrive') + (Get-ChildItem -LiteralPath $userProfile -Directory -Filter 'OneDrive*' -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Name)
foreach ($name in ($oneDriveCandidates | Select-Object -Unique)) {
    $candidate = Join-Path $userProfile $name
    if (Test-Path -LiteralPath $candidate) { $oneDriveRoot = $candidate; break }
}

# --- Helpers --------------------------------------------------------------
function Write-Step  { param($msg) Write-Host "`n==> $msg" -ForegroundColor Cyan }
function Write-OK    { param($msg) Write-Host "  [OK] $msg" -ForegroundColor Green }
function Write-Warn2 { param($msg) Write-Host "  [AVISO] $msg" -ForegroundColor Yellow }

function Test-IsJunction {
    param([string]$Path)
    if (-not (Test-Path -LiteralPath $Path)) { return $false }
    return (Get-Item -LiteralPath $Path -Force).Attributes.HasFlag([IO.FileAttributes]::ReparsePoint)
}

function Get-JunctionTarget {
    param([string]$Path)
    (Get-Item -LiteralPath $Path -Force).Target
}

function Get-ItemCount {
    param([string]$Path)
    if (-not (Test-Path -LiteralPath $Path)) { return 0 }
    @(Get-ChildItem -LiteralPath $Path -Force -ErrorAction SilentlyContinue).Count
}

# --- 1. Validaciones ------------------------------------------------------
if (-not $oneDriveRoot) {
    Write-Error "No se encontro ninguna carpeta de OneDrive en $userProfile.`nAsegurate de tener OneDrive instalado e iniciada la sesion."
    exit 1
}
Write-OK "OneDrive detectado en: $oneDriveRoot"

if (-not (Test-Path -LiteralPath $opencodePath)) {
    Write-Error "No se encontro la carpeta de opencode en: $opencodePath`nInicia opencode al menos una vez para que cree su estructura."
    exit 1
}

# --- 2. Si ya es junction, salimos ----------------------------------------
if (Test-IsJunction $storagePath) {
    $target = Get-JunctionTarget $storagePath
    Write-OK "El storage ya es un junction. Nada que hacer."
    Write-Host "       Apunta a: $target" -ForegroundColor Gray
    exit 0
}

# --- 3. Definir destino en OneDrive ---------------------------------------
$targetPath = Join-Path $oneDriveRoot 'opencode-storage'

if (-not (Test-Path -LiteralPath $targetPath)) {
    New-Item -ItemType Directory -Path $targetPath -Force | Out-Null
    Write-OK "Creada carpeta destino: $targetPath"
} else {
    Write-OK "Carpeta destino ya existe: $targetPath"
}

# --- 4. Mover contenido si hay -------------------------------------------
$storageItemCount = Get-ItemCount $storagePath
$targetItemCount  = Get-ItemCount $targetPath

if ($storageItemCount -gt 0) {
    Write-Step "Moviendo $storageItemCount elementos de storage a OneDrive..."

    if ($targetItemCount -gt 0) {
        Write-Warn2 "El destino ya tiene $targetItemCount elementos (probablemente sincronizados desde otro equipo)."
        $resp = Read-Host "       Continuar de todos modos? Se omitiran los archivos que ya existan. (s/N)"
        if ($resp -ne 's' -and $resp -ne 'S') {
            Write-Host "       Operacion cancelada." -ForegroundColor Yellow
            exit 0
        }
    }

    $moved = 0; $skipped = 0
    Get-ChildItem -LiteralPath $storagePath -Force | ForEach-Object {
        $dest = Join-Path $targetPath $_.Name
        if (Test-Path -LiteralPath $dest) {
            Write-Warn2 "Ya existe, se omite: $($_.Name)"
            $skipped++
        } else {
            Move-Item -LiteralPath $_.FullName -Destination $targetPath -Force
            $moved++
        }
    }
    Write-OK "Movidos: $moved  |  Omitidos: $skipped"
}

# --- 5. Eliminar storage original (ya vacio) ------------------------------
if (Test-Path -LiteralPath $storagePath) {
    Remove-Item -LiteralPath $storagePath -Recurse -Force
    Write-OK "Storage original vacio eliminado."
}

# --- 6. Crear el junction -------------------------------------------------
New-Item -ItemType Junction -Path $storagePath -Target $targetPath | Out-Null
Write-OK "Junction creado."
Write-Host "       $storagePath  -->  $targetPath" -ForegroundColor Gray

# --- 7. Resultado ---------------------------------------------------------
Write-Host ""
Write-Host "==============================================================" -ForegroundColor Green
Write-Host " Listo. Las sesiones de opencode ahora se sincronizan" -ForegroundColor Green
Write-Host " a traves de OneDrive en: $targetPath" -ForegroundColor Green
Write-Host "==============================================================" -ForegroundColor Green
Write-Host ""
Write-Host "Pasos para que el otro equipo las vea:" -ForegroundColor Cyan
Write-Host "  1. Instala OneDrive e inicia sesion con la MISMA cuenta." -ForegroundColor White
Write-Host "  2. Espera a que la carpeta 'opencode-storage' se sincronice." -ForegroundColor White
Write-Host "  3. Ejecuta este mismo script en ese equipo." -ForegroundColor White
Write-Host ""

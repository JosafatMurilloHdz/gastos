# unsync-opencode-storage.ps1
# Revierte la sincronizacion: copia el contenido del junction de vuelta a
# la ubicacion original (~/.local/share/opencode/storage) y elimina el
# junction. NO borra los datos en OneDrive (queda como respaldo).
#
# Uso:
#   powershell -ExecutionPolicy Bypass -File .\scripts\unsync-opencode-storage.ps1

[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'

$userProfile = $env:USERPROFILE
$storagePath = Join-Path $userProfile '.local\share\opencode\storage'

function Write-Step { param($msg) Write-Host "`n==> $msg" -ForegroundColor Cyan }
function Write-OK   { param($msg) Write-Host "  [OK] $msg" -ForegroundColor Green }

function Test-IsJunction {
    param([string]$Path)
    if (-not (Test-Path -LiteralPath $Path)) { return $false }
    return (Get-Item -LiteralPath $Path -Force).Attributes.HasFlag([IO.FileAttributes]::ReparsePoint)
}

if (-not (Test-Path -LiteralPath $storagePath)) {
    Write-Host "No existe $storagePath. Nada que revertir." -ForegroundColor Yellow
    exit 0
}

if (-not (Test-IsJunction $storagePath)) {
    Write-Host "El storage NO es un junction. Nada que revertir." -ForegroundColor Yellow
    exit 0
}

$target = (Get-Item -LiteralPath $storagePath -Force).Target
Write-Step "Revirtiendo junction: $storagePath  -->  $target"

# 1. Crear storage real (no junction) con el contenido del junction
$tempReal = "$storagePath.real"
if (Test-Path -LiteralPath $tempReal) { Remove-Item -LiteralPath $tempReal -Recurse -Force }
New-Item -ItemType Directory -Path $tempReal -Force | Out-Null

Write-OK "Copiando contenido a $tempReal ..."
Copy-Item -LiteralPath (Join-Path $target '*') -Destination $tempReal -Recurse -Force

# 2. Eliminar el junction
Remove-Item -LiteralPath $storagePath -Recurse -Force

# 3. Renombrar el real al nombre final
Rename-Item -LiteralPath $tempReal -NewName 'storage'
Write-OK "Junction eliminado. Storage restaurado a la ruta original."

Write-Host ""
Write-Host "El contenido sigue disponible en OneDrive:" -ForegroundColor Cyan
Write-Host "  $target" -ForegroundColor White
Write-Host "Puedes eliminarlo a mano cuando quieras desde el Explorador de archivos." -ForegroundColor Gray

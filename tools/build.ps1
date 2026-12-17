# build.ps1 - export the Godot project to a runnable folder.
#
# Usage:
#   .\tools\build.ps1
#   .\tools\build.ps1 -Preset "Windows Desktop" -OutDir "build/windows"
#
# Requires:
#   1. "godot" on PATH, or the GODOT environment variable pointing at godot.exe
#   2. An export preset named exactly like the -Preset value
#      (Godot editor: Project > Export > Add > Windows Desktop, rename the preset)

param(
    [string]$Preset = "Windows Desktop",
    [string]$OutDir = "build/windows",
    [string]$Godot = $env:GODOT
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

if ([string]::IsNullOrWhiteSpace($Godot)) {
    $cmd = Get-Command godot -ErrorAction SilentlyContinue
    if (-not $cmd) {
        Write-Host "[ERROR] godot not found. Put godot.exe on PATH or set the GODOT env var." -ForegroundColor Red
        exit 1
    }
    $Godot = $cmd.Source
}

Write-Host "[1/4] engine: $Godot"
& $Godot --version

if (-not (Test-Path "export_presets.cfg")) {
    Write-Host "[ERROR] export_presets.cfg not found." -ForegroundColor Red
    Write-Host "        Open the project in the Godot editor, then:"
    Write-Host "        Project > Export > Add... > Windows Desktop"
    Write-Host "        rename the preset to '$Preset', close the dialog, run this script again."
    exit 1
}

New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
$target = Join-Path $OutDir "game.exe"

Write-Host "[2/4] exporting to $target"
& $Godot --headless --path . --export-release $Preset $target
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] export failed with exit code $LASTEXITCODE" -ForegroundColor Red
    exit $LASTEXITCODE
}

if (-not (Test-Path $target)) {
    Write-Host "[ERROR] export reported success but $target is missing." -ForegroundColor Red
    Write-Host "        Check that the preset name matches exactly (case and spaces matter)."
    exit 1
}

Write-Host "[3/4] output:"
Get-ChildItem $OutDir | Select-Object Name, Length | Format-Table -AutoSize

Write-Host "[4/4] done. Copy the whole '$OutDir' folder to another machine and double-click game.exe."

# Builds the Bloom debug APK end-to-end.
# Requires: Node 20+, Android SDK at $env:ANDROID_HOME (or D:\code\android-sdk), JDK 21 (auto-detected by Gradle).
param(
    [string]$SdkDir = $(if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { 'D:\code\android-sdk' })
)

$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

# Prefer a JDK 21 for the Gradle daemon itself (toolchains still auto-detect any JDK 21)
$jdk21 = Get-ChildItem 'C:\Program Files\Eclipse Adoptium' -Directory -ErrorAction SilentlyContinue |
    Where-Object { $_.Name -like '*21*' } | Select-Object -First 1
if ($jdk21) { $env:JAVA_HOME = $jdk21.FullName }

$env:ANDROID_HOME = $SdkDir
$env:ANDROID_SDK_ROOT = $SdkDir

Write-Host '1/4 Building web assets…' -ForegroundColor Cyan
npm run build
if ($LASTEXITCODE -ne 0) { throw 'web build failed' }

Write-Host '2/4 Syncing to Android…' -ForegroundColor Cyan
npx cap sync android
if ($LASTEXITCODE -ne 0) { throw 'cap sync failed' }

Write-Host '3/4 Assembling APK (first run downloads dependencies)…' -ForegroundColor Cyan
Push-Location android
& .\gradlew.bat assembleDebug
$code = $LASTEXITCODE
Pop-Location
if ($code -ne 0) { throw 'gradle build failed' }

$apk = Join-Path $PSScriptRoot 'android\app\build\outputs\apk\debug\app-debug.apk'
if (-not (Test-Path $apk)) { throw "APK not found at $apk" }

$releaseDir = Join-Path $PSScriptRoot 'releases'
New-Item -ItemType Directory -Force -Path $releaseDir | Out-Null
$dest = Join-Path $releaseDir 'Bloom-debug.apk'
Copy-Item $apk $dest -Force
Write-Host "`nDone ✔  $dest" -ForegroundColor Green
Get-Item $dest | Select-Object FullName, @{n = 'MB'; e = { [math]::Round($_.Length / 1MB, 1) } }

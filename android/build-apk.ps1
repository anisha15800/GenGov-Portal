# Build Debug APK for GenGov AI Android App
$ErrorActionPreference = "Stop"

if (Test-Path "C:\Program Files\Eclipse Adoptium\jdk-21.0.13.9-hotspot\bin\javac.exe") {
    $env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-21.0.13.9-hotspot"
    $env:PATH = "C:\Program Files\Eclipse Adoptium\jdk-21.0.13.9-hotspot\bin;$env:PATH"
} elseif (Test-Path "C:\Program Files\Android\Android Studio\jbr\bin\javac.exe") {
    $env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
    $env:PATH = "C:\Program Files\Android\Android Studio\jbr\bin;$env:PATH"
} elseif (Test-Path "C:\Program Files\Java\jdk-20\bin\javac.exe") {
    $env:JAVA_HOME = "C:\Program Files\Java\jdk-20"
    $env:PATH = "C:\Program Files\Java\jdk-20\bin;$env:PATH"
}

$AndroidDir = $PSScriptRoot
$DefaultSdk = Join-Path $env:LOCALAPPDATA "Android\Sdk"

# Ensure Android SDK is configured before running Gradle
$LocalProps = Join-Path $AndroidDir "local.properties"
if (-not $env:ANDROID_HOME -and -not (Test-Path $LocalProps)) {
    if (Test-Path $DefaultSdk) {
        $sdkEscaped = $DefaultSdk -replace '\\', '\\\\'
        "sdk.dir=$sdkEscaped" | Set-Content -Path $LocalProps -Encoding ASCII
        Write-Host "Created local.properties pointing to $DefaultSdk" -ForegroundColor Yellow
    } else {
        Write-Host "Android SDK not found at $DefaultSdk." -ForegroundColor Red
        Write-Host "Please install Android Studio (or Android SDK Command-line Tools), or set ANDROID_HOME, then re-run this script." -ForegroundColor Yellow
        exit 1
    }
}

# 1. Sync latest web build into android/
& (Join-Path $AndroidDir "sync-android.ps1")

# 2. Build APK using Gradle Wrapper
Write-Host "Compiling Android Debug APK with Gradle..." -ForegroundColor Cyan
Push-Location $AndroidDir
try {
    .\gradlew.bat assembleDebug
    if ($LASTEXITCODE -ne 0) { throw "Gradle assembleDebug failed." }
}
finally {
    Pop-Location
}

$ApkPath = Join-Path $AndroidDir "app\build\outputs\apk\debug\app-debug.apk"
if (Test-Path $ApkPath) {
    Write-Host ""
    Write-Host "APK built successfully!" -ForegroundColor Green
    Write-Host "APK Location: $ApkPath" -ForegroundColor Cyan
    Write-Host "Install to connected USB phone with: adb install -r `"$ApkPath`"" -ForegroundColor Gray
}


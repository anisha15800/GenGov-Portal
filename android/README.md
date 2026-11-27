# 📱 GenGov Portal — Android Native Module

This directory contains the native Android project (Capacitor wrapper) for **GenGov Portal**.

## Requirements
- **Java SDK**: Java 21 (Adoptium or Android Studio JBR)
- **Android SDK**: API Level 34+ (Android 14/15)
- **Platform Tools**: `adb.exe` installed in `$LOCALAPPDATA/Android/Sdk/platform-tools`

## Workflow

### 1. Update Android Assets from Frontend:
Whenever you make changes in the `frontend` folder, sync them to Android:
```powershell
cd ../frontend
npm run build
npx cap sync android
```

### 2. Build Debug APK:
```powershell
cd ../android
./gradlew.bat assembleDebug
```
The output APK is generated at:
`android/app/build/outputs/apk/debug/app-debug.apk`

### 3. Install on USB Device:
```powershell
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" install -r app/build/outputs/apk/debug/app-debug.apk
```

### 4. Open in Android Studio:
You can also open this folder directly in Android Studio (`File -> Open -> majorproject/android`) and run on an emulator or physical device using the Run button.

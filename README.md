# MyNote

Simple notes app (Angular) packaged for Linux, Windows, and Android.

## Download

Prebuilt packages are available on the [Releases](https://github.com/ThetKyiHtun/myNote/releases/latest) page:

- **Linux:** `MyNote-1.0.0.AppImage`, `my-note_1.0.0_amd64.deb`
- **Windows:** `MyNote Setup 1.0.0.exe` (installer), `MyNote-1.0.0-win.zip` (portable)
- **Android:** `MyNote-1.0.0-android-debug.apk`

## Development

```bash
npm install
npm start        # dev server at http://localhost:4200
npm run build    # production build -> dist/myNote/browser
npm test         # unit tests (Vitest)
```

## Packaging

### Linux (Electron)
```bash
npm run package:linux
```
Outputs in `release/`:
- `MyNote-1.0.0.AppImage`
- `my-note_1.0.0_amd64.deb`

### Windows (Electron)
```bash
npm run package:win
```
Outputs in `release/`:
- `MyNote Setup 1.0.0.exe` (NSIS installer)
- `MyNote-1.0.0-win.zip` (portable)

### Android (Capacitor)
Requires Android SDK + JDK 17/21 (`ANDROID_HOME` and `JAVA_HOME` set, `android/local.properties` with `sdk.dir`).
```bash
npm run package:android          # build web + cap sync
cd android && ./gradlew assembleDebug
```
Output: `android/app/build/outputs/apk/debug/app-debug.apk`

## Install

- **Linux (deb, Debian/Ubuntu):** `sudo apt install ./release/my-note_1.0.0_amd64.deb`
- **Linux (AppImage):** `chmod +x ./release/MyNote-1.0.0.AppImage && ./release/MyNote-1.0.0.AppImage`
- **Windows (installer):** run `release\MyNote Setup 1.0.0.exe` (SmartScreen: “More info” → “Run anyway”).
- **Windows (portable):** unzip `release\MyNote-1.0.0-win.zip` and run `MyNote.exe`.
- **Android:** copy `app-debug.apk` to the device and open it (allow “Install unknown apps”), or `adb install -r android/app/build/outputs/apk/debug/app-debug.apk`.

## Project structure

- `src/` — Angular app source
- `electron/` — Electron main process (`main.cjs`) and icon
- `android/` — Capacitor Android project
- `capacitor.config.ts` — Capacitor config

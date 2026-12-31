# NYX SIGNAL

Generative particle live wallpaper built around the original HTML animation.

## Downloads

<p align="center">
  <a href="https://github.com/Dreamhacker-Fear/Nyx-Bg/releases/latest/download/app-debug.apk">
    <img alt="Download Android APK" src="https://img.shields.io/badge/Download-Android%20APK-3DDC84?style=for-the-badge&logo=android&logoColor=white">
  </a>
  &nbsp;
  <a href="https://github.com/Dreamhacker-Fear/Nyx-Bg/releases/latest/download/NYX-SIGNAL-Windows.zip">
    <img alt="Download Windows ZIP" src="https://img.shields.io/badge/Download-Windows%20ZIP-0078D4?style=for-the-badge&logo=windows&logoColor=white">
  </a>
  &nbsp;
  <a href="https://github.com/Dreamhacker-Fear/Nyx-Bg/releases/latest/download/NYX-SIGNAL-Portable.exe">
    <img alt="Download standalone Windows EXE" src="https://img.shields.io/badge/Download-Standalone%20Windows%20EXE-0078D4?style=for-the-badge&logo=windows&logoColor=white">
  </a>
</p>

These buttons download the latest published build directly. The files become available after the GitHub Actions build finishes successfully.

> **Colour-wheel update:** The current desktop source has the basic two-colour picker. The newer version with dedicated colour-wheel controls and brightness sliders has been uploaded as a development ZIP, but it has **not yet been integrated into the app or included in the published EXE**. The download buttons below therefore do not contain that newer control window yet.

### Which Windows download?
- **Standalone EXE:** Download `NYX-SIGNAL-Portable.exe` and run it. No separate wallpaper engine, browser, or runtime installation is required. This is the easiest option for most Windows users.
- **Windows ZIP (Lively):** Use this if you already use Lively Wallpaper.

[View build status](https://github.com/Dreamhacker-Fear/Nyx-Bg/actions/workflows/build.yml) · [View releases](https://github.com/Dreamhacker-Fear/Nyx-Bg/releases)

## Windows — standalone EXE
1. Download **NYX-SIGNAL-Portable.exe** from the button above. It is the currently published build; check the note above for the status of the newer colour-wheel controls.
2. Run the EXE. Windows may show a security confirmation because the app is not code-signed.
3. NYX SIGNAL opens as a desktop wallpaper. Close it from its app window/task controls if needed.

## Windows — Lively Wallpaper
1. Install [Lively Wallpaper](https://www.rocksdanister.com/lively/).
2. Download and extract the Windows ZIP above.
3. Import the `NYX-SIGNAL` folder into Lively.

## Android
1. Download the APK above.
2. Open the downloaded APK and install NYX SIGNAL.
3. Open NYX SIGNAL and tap **Set wallpaper**.

The Android live wallpaper integration is an initial experimental WebView renderer and needs testing on real devices/Android versions. Launcher wallpaper surfaces do not provide normal touch input, so swipe interactions are not available while applied. Tilt/shake sensor bridging is not included yet.

## Source layout
- `index.html`: desktop web wallpaper
- `windows/NYX-SIGNAL/`: Lively package
- `android/`: Android app and wallpaper service
- `desktop/`: standalone Windows desktop wallpaper app
- `.github/workflows/build.yml`: APK and Windows package builds

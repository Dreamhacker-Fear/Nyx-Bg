# NYX

Generative particle live wallpaper built around the original HTML animation.

## Procedural endless formations

`forms.js` grows every new formation from the last one. A genome holds up to two shape generators (knot, supershape, orbits, vortex, fractal, wave, flow field), each with its own random seed, plus up to three warps (twist, stretch, bend, ripple, taper, mirror). A swipe or the 12 second timer mutates it. Recent shapes are fingerprinted, and candidates too close to them are rejected. Targets are computed once per formation and particles drift to them with the original physics.

The copies of `forms.js` next to each `index.html` must stay identical.

## Downloads

<p align="center">
  <a href="https://github.com/Dreamhacker-Fear/Nyx-Bg/releases/latest/download/NYX.apk">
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

> **Colour controls:** The Android app now includes two colour wheels (A and B) with separate brightness sliders. The latest Android build completed successfully and is available from the Android APK download above. The Windows desktop app still uses its basic two-colour picker; the newer wheel controls are not yet integrated into the Windows build.

### Which Windows download?
- **Standalone EXE:** Download `NYX-SIGNAL-Portable.exe` and run it. No separate wallpaper engine, browser, or runtime installation is required. This is the easiest option for most Windows users.
- **Windows ZIP (Lively):** Use this if you already use Lively Wallpaper.

[View build status](https://github.com/Dreamhacker-Fear/Nyx-Bg/actions/workflows/build.yml) · [View releases](https://github.com/Dreamhacker-Fear/Nyx-Bg/releases)

## Windows — standalone EXE
1. Download **NYX-SIGNAL-Portable.exe** from the button above. The Windows build currently has the basic two-colour picker, not the newer wheel controls.
2. Run the EXE. Windows may show a security confirmation because the app is not code-signed.
3. NYX SIGNAL opens as a desktop wallpaper. Close it from its app window/task controls if needed.

## Windows — Lively Wallpaper
1. Install [Lively Wallpaper](https://www.rocksdanister.com/lively/).
2. Download and extract the Windows ZIP above.
3. Import the `NYX-SIGNAL` folder into Lively.

## Android
1. Download the APK above.
2. Open the downloaded APK and install NYX.
3. Open NYX and tap **Set wallpaper**.
4. Open the colour controls on the wallpaper to adjust Colour A and Colour B with the colour wheels and brightness sliders.

The Android live wallpaper integration uses a WebView renderer. The colour controls are included in the Android build. Touch forwarding and swipe interaction can vary by launcher/device, so test these on your phone; the launcher may intercept wallpaper gestures. Tilt/shake sensor bridging is not included yet.

## Source layout
- `index.html`: desktop web wallpaper
- `windows/NYX-SIGNAL/`: Lively package
- `android/`: Android app and wallpaper service
- `desktop/`: standalone Windows desktop wallpaper app
- `.github/workflows/build.yml`: APK and Windows package builds

# NYX

Generative particle live wallpaper built around the original HTML animation.

## Procedural endless formations

`forms.js` grows every new formation from the last one. A genome holds up to two shape generators (knot, supershape, orbits, vortex, fractal, wave, flow field), each with its own random seed, plus up to three warps (twist, stretch, bend, ripple, taper, mirror). A swipe or the 12 second timer mutates it. Recent shapes are fingerprinted, and candidates too close to them are rejected. Targets are computed once per formation and particles drift to them with the original physics.

The copies of `forms.js` next to each `index.html` must stay identical.

## Backgrounds
The app has three: **Signal** (the particle forms), **Depth** (your own pictures as a 3D cloud of grains that scatters and gathers) and **Doors** (an endless walk through six ASCII worlds, in colour or black and white). Pick one in the app. Depth and Doors need WebGL2.

## Latest downloads

All links below point to the newest published release (they update automatically when a new build is published).

<p align="center">
  <a href="https://github.com/Dreamhacker-Fear/Nyx-Bg/releases/latest/download/NYX-SIGNAL-Setup.exe">
    <img alt="Download Windows installer" src="https://img.shields.io/badge/Download-Windows%20Installer-0078D4?style=for-the-badge&logo=windows&logoColor=white">
  </a>
  &nbsp;
  <a href="https://github.com/Dreamhacker-Fear/Nyx-Bg/releases/latest/download/NYX-SIGNAL-Portable.exe">
    <img alt="Download portable Windows EXE" src="https://img.shields.io/badge/Download-Portable%20Windows%20EXE-0078D4?style=for-the-badge&logo=windows&logoColor=white">
  </a>
  &nbsp;
  <a href="https://github.com/Dreamhacker-Fear/Nyx-Bg/releases/latest/download/NYX.apk">
    <img alt="Download latest Android APK" src="https://img.shields.io/badge/Download-Android%20APK-3DDC84?style=for-the-badge&logo=android&logoColor=white">
  </a>
  &nbsp;
  <a href="https://github.com/Dreamhacker-Fear/Nyx-Bg/releases/latest/download/NYX-SIGNAL-Windows.zip">
    <img alt="Download Windows ZIP for Lively" src="https://img.shields.io/badge/Download-Lively%20Windows%20ZIP-0078D4?style=for-the-badge&logo=windows&logoColor=white">
  </a>
</p>

The Windows installer and portable EXE include the latest desktop wallpaper-layer safety fix. The Android button downloads the latest published APK.

These buttons download the latest published build directly. The files become available after the GitHub Actions build finishes successfully.

> **Colour controls:** The Android app has two particle colour wheels. The Windows app has wheels for particles and background, plus your own background picture.

### Which Windows download?
- **Standalone EXE:** Download `NYX-SIGNAL-Portable.exe` and run it. No separate wallpaper engine, browser, or runtime installation is required. This is the easiest option for most Windows users.
- **Windows ZIP (Lively):** Use this if you already use Lively Wallpaper.

[View build status](https://github.com/Dreamhacker-Fear/Nyx-Bg/actions/workflows/build.yml) · [View releases](https://github.com/Dreamhacker-Fear/Nyx-Bg/releases)

## Windows — standalone EXE
1. Download **NYX-SIGNAL-Portable.exe** from the button above.
2. Run the EXE. Windows may show a security confirmation because the app is not code-signed.
3. NYX SIGNAL opens its app window and shows the wallpaper. Closing the window keeps the wallpaper running; quit from the tray icon.

## Windows — Lively Wallpaper
1. Install [Lively Wallpaper](https://www.rocksdanister.com/lively/).
2. Download and extract the Windows ZIP above.
3. Import the `NYX-SIGNAL` folder into Lively.

## Android
1. Download the APK above.
2. Open the downloaded APK and install NYX.
3. Open NYX and tap **Set wallpaper**.
4. Change particle colours on the app screen; the wallpaper picks them up.

The Android live wallpaper integration uses a WebView renderer. The colour controls are included in the Android build. Touch forwarding and swipe interaction can vary by launcher/device, so test these on your phone; the launcher may intercept wallpaper gestures. Tilt/shake sensor bridging is not included yet.

## Source layout
- `index.html`: desktop web wallpaper
- `windows/NYX-SIGNAL/`: Lively package
- `android/`: Android app and wallpaper service
- `desktop/`: standalone Windows desktop wallpaper app
- `.github/workflows/build.yml`: APK and Windows package builds

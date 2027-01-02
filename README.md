# NYX

Generative particle live wallpaper built around the original HTML animation.

## Procedural endless formations

`forms.js` grows every new formation from the last one. A genome holds up to two shape generators (knot, supershape, orbits, vortex, fractal, wave, flow field), each with its own random seed, plus up to three warps (twist, stretch, bend, ripple, taper, mirror). A swipe or the 12 second timer mutates it. Recent shapes are fingerprinted, and candidates too close to them are rejected. Targets are computed once per formation and particles drift to them with the original physics.

The copies of `forms.js` next to each `index.html` must stay identical.

## Backgrounds
Pick one in the app:

- **Signal**: the particle forms.
- **Depth**: your own pictures as a 3D cloud of grains.
- **Doors**: a walk through twelve ASCII worlds, in colour or black and white.
- **Fractal**: six worlds to fly through. Hold where you want to go, quick tap for the next.
- **Noir**: six black and white ASCII scenes.
- **Forms**: flower, eye, clockwork and jellyfish built out of characters.
- **Video**: nine built-in ASCII clips, plus any videos you add from your own device. Loops without sound.

Drag to look around, tap for the next scene (Doors: hold to walk faster). Everything except Signal needs WebGL2.

## Download NYX

**Choose the download for your device. Most people only need one of these two buttons:**

<p align="center">
  <a href="https://github.com/Dreamhacker-Fear/Nyx-Bg/releases/latest/download/NYX-SIGNAL-Setup.exe">
    <img alt="Download NYX for Windows — recommended installer" src="https://img.shields.io/badge/Windows-Download%20Installer-0078D4?style=for-the-badge&logo=windows&logoColor=white">
  </a>
  &nbsp;
  <a href="https://github.com/Dreamhacker-Fear/Nyx-Bg/releases/latest/download/NYX.apk">
    <img alt="Download NYX for Android APK" src="https://img.shields.io/badge/Android-Download%20APK-3DDC84?style=for-the-badge&logo=android&logoColor=white">
  </a>
</p>

- **Windows PC:** Click **Windows — Download Installer**. This is the normal choice. Run the downloaded installer and follow the prompts.
- **Android phone:** Click **Android — Download APK**. Open the APK to install it; Android may ask you to allow installation from your browser.

These links always point to the newest published release.

### Other Windows options (only if you need them)

- **Portable version:** [Download NYX-SIGNAL-Portable.exe](https://github.com/Dreamhacker-Fear/Nyx-Bg/releases/latest/download/NYX-SIGNAL-Portable.exe) — use this if you specifically want to run NYX without installing it.
- **Lively Wallpaper package:** [Download NYX-SIGNAL-Windows.zip](https://github.com/Dreamhacker-Fear/Nyx-Bg/releases/latest/download/NYX-SIGNAL-Windows.zip) — use this only if you already use [Lively Wallpaper](https://www.rocksdanister.com/lively/).

[View build status](https://github.com/Dreamhacker-Fear/Nyx-Bg/actions/workflows/build.yml) · [View all releases](https://github.com/Dreamhacker-Fear/Nyx-Bg/releases)

> **Colour controls:** The Android app has two particle colour wheels. The Windows app has wheels for particles and background, plus your own background picture.

## Windows — installer (recommended)

1. Download the Windows installer using the button above.
2. Run the downloaded installer and follow the prompts.
3. Windows may show a security confirmation because the app is not code-signed.
4. Launch NYX SIGNAL. Closing the window keeps the wallpaper running; quit from the tray icon.

## Windows — portable version

1. Download **NYX-SIGNAL-Portable.exe** from the optional link above.
2. Run the EXE. No separate wallpaper engine, browser, or runtime installation is required.

## Windows — Lively Wallpaper

1. Install [Lively Wallpaper](https://www.rocksdanister.com/lively/).
2. Download and extract the Windows ZIP from the optional link above.
3. Import the `NYX-SIGNAL` folder into Lively.

## Android

1. Download the APK using the Android button above.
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

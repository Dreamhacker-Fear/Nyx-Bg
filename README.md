# NYX SIGNAL

Generative particle live wallpaper built around the original HTML animation.

## Downloads

<p align="center">
  <a href="https://github.com/Dreamhacker-Fear/Nyx-Bg/actions/workflows/build.yml">
    <img alt="Download Android APK" src="https://img.shields.io/badge/Download-Android%20APK-3DDC84?style=for-the-badge&logo=android&logoColor=white">
  </a>
  &nbsp;
  <a href="https://github.com/Dreamhacker-Fear/Nyx-Bg/actions/workflows/build.yml">
    <img alt="Download Windows ZIP" src="https://img.shields.io/badge/Download-Windows%20ZIP-0078D4?style=for-the-badge&logo=windows&logoColor=white">
  </a>
</p>

**How to download:** Open the latest successful **Build NYX SIGNAL** run below, scroll to **Artifacts**, then download:
- `nyx-signal-android-apk` for Android (extract the ZIP to get `app-debug.apk`).
- `nyx-signal-windows-lively` for the Windows/Lively package.

[Open latest build runs](https://github.com/Dreamhacker-Fear/Nyx-Bg/actions/workflows/build.yml)

## Windows (Lively Wallpaper)
1. Install [Lively Wallpaper](https://www.rocksdanister.com/lively/).
2. Download and extract `nyx-signal-windows-lively` from the latest successful build.
3. Import the `NYX-SIGNAL` folder into Lively.

## Android
1. Download and extract `nyx-signal-android-apk`.
2. Install `app-debug.apk`.
3. Open NYX SIGNAL and tap **Set wallpaper**.

The Android live wallpaper integration is an initial experimental WebView renderer and needs testing on real devices/Android versions. Launcher wallpaper surfaces do not provide normal touch input, so swipe interactions are not available while applied. Tilt/shake sensor bridging is not included yet.

## Source layout
- `index.html`: desktop web wallpaper
- `windows/NYX-SIGNAL/`: Lively package
- `android/`: Android app and wallpaper service
- `.github/workflows/build.yml`: APK and Windows package builds

# NYX SIGNAL

Generative particle live wallpaper built around the original HTML animation.

## Windows (Lively Wallpaper)
1. Install [Lively Wallpaper](https://www.rocksdanister.com/lively/).
2. Download the `nyx-signal-windows-lively` artifact from the latest GitHub Actions run.
3. Extract the ZIP and import the `NYX-SIGNAL` folder into Lively.

## Android
The Android Studio project is in `android/`. GitHub Actions builds a debug APK on pushes and manual runs. Download `nyx-signal-android-apk` from the Actions run. Install it, open NYX SIGNAL, and tap **Set wallpaper**.

The Android live wallpaper integration is an initial experimental WebView renderer and needs testing on real devices/Android versions. Launcher wallpaper surfaces do not provide normal touch input, so swipe interactions are not available while applied. Tilt/shake sensor bridging is not included yet.

## Source layout
- `index.html`: desktop web wallpaper
- `windows/NYX-SIGNAL/`: Lively package
- `android/`: Android app and wallpaper service
- `.github/workflows/build.yml`: APK and Windows package builds

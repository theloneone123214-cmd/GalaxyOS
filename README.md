# GalaxyOS

A separate Android launcher project exploring a solar-system interface: folders as planets, nested folders as moons, and a central home hub.

The first milestone is a native Kotlin + Jetpack Compose prototype. This project is independent from UnixLiteLauncher.

## Build

The repository includes a GitHub Actions workflow that builds a debug APK on pushes to `main`, pull requests, or manual workflow dispatch.

To build locally with JDK 17 and Android SDK 35 installed:

```bash
gradle --no-daemon :app:assembleDebug
```

The debug APK is produced at `app/build/outputs/apk/debug/app-debug.apk`.

## Current scope

This is an early visual prototype. Real installed-app discovery, persistent user-created folders, drag-and-drop, customization, accessibility review, and physical-device testing remain future milestones.

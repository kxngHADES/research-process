# Research Process mobile

Flutter client for phones and tablets.

## Prerequisites

- Flutter 3.32+ (Dart 3.8+)
- An Android emulator/device, iOS simulator/device, or Flutter web target

## Setup

Platform folders (`android/`, `ios/`, ...) are generated per machine. Commit your work first, then generate them once:

```bash
flutter create --platforms=android,ios,web .
flutter pub get
```

## Shared environment

The app compiles the repository root `.env` into the build with Flutter's `--dart-define-from-file` flag. Run commands from this directory:

```bash
flutter run --dart-define-from-file=../.env
flutter build apk --dart-define-from-file=../.env
```

`lib/src/env.dart` reads the values through `String.fromEnvironment`. Without the flag the app uses built-in defaults, so `flutter test` and a plain `flutter run` still work.

For an IDE, add `--dart-define-from-file=../.env` to the run configuration arguments.

Built-in defaults target `http://localhost:3000`. On the Android emulator `localhost` refers to the emulator itself, so pass:

```bash
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3000 --dart-define=API_PORT=3000
```

or use your machine's LAN IP for a physical device. Android release builds also need network access: after `flutter create`, add `<uses-permission android:name="android.permission.INTERNET"/>` to `android/app/src/main/AndroidManifest.xml` (debug/profile manifests already include it).

## Authentication

`lib/src/auth_page.dart` is the first screen (`AuthGate` in `lib/src/app.dart`). It handles Sign in / Register and calls `lib/src/api/auth_api.dart`, which posts to `{API_BASE_URL}/api/auth/register` and `/api/auth/login` — the same endpoints as web and desktop. On success the app opens `AdaptiveShell` with the signed-in username and a Sign out action.

The layout is responsive: phones show the form full width, while wide screens (tablet landscape, `>= 900` logical pixels) show a branded panel beside the form.

## Run

```bash
flutter run --dart-define-from-file=../.env
```

## Test

```bash
flutter test
```

## Tablet support

The layout adapts to the available width instead of assuming a phone:

- `lib/src/layout.dart` defines the breakpoints: compact `< 600`, medium `600-999`, expanded `>= 1000` logical pixels.
- Phones get a `NavigationBar`; tablets get a `NavigationRail`, extended on large landscape screens (`lib/src/adaptive_shell.dart`).
- Dashboard cards flow with `Wrap`/`LayoutBuilder`, going from one to three columns (`lib/src/pages/overview_page.dart`).
- Content is centered with a `1100px` max width and uses `SafeArea`, so landscape, split-screen, and rotation stay usable.
- The Settings page shows the active window size class for quick verification on a device.

When you generate the Android platform folder, keep tablets enabled:

- Leave `android:resizeableActivity` at its default (`true` for modern target SDKs) and do not lock `screenOrientation`.
- Run on a tablet emulator such as Pixel Tablet, or an iPad simulator, and rotate the device to confirm the rail/expanded layout.

iOS projects created by `flutter create` already target both iPhone and iPad (`TARGETED_DEVICE_FAMILY = "1,2"`).

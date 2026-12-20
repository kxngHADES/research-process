# Auto-update and desktop setup wizard

## Feature scope

- **Desktop auto-update:** checks the latest published GitHub Release for `kxngHADES/research-process`, compares semantic versions, downloads the matching release archive and `checksums.txt`, verifies SHA-256, safely extracts the binary, and replaces the installed executable. The user confirms the update and is prompted to restart.
- **Mobile auto-update:** checks the same GitHub Release on launch and from Settings. On Android, downloads `research-process-mobile-android.apk`, verifies its SHA-256, and starts the Android package installer. On iOS, opens the release page because iOS cannot install unsigned IPAs from GitHub.
- **Desktop first-run setup wizard:** on first launch, guides the user through welcome → API server URL → optional connection test → save. Settings are stored in a per-user JSON file; later launches go straight to sign-in. The wizard can be reopened from the app to change the server.
- **Release pipeline support:** publish stable, non-versioned release asset names plus a `checksums.txt` so updaters do not need to guess filenames.

### In scope

- Go packages `desktop/internal/update` and additions to `desktop/internal/config`, plus Fyne wizard/update UI in `desktop/main.go`.
- Flutter update client, controller, update dialog/banner, Settings entry, and tests under `mobile/lib/src/update` and `mobile/lib/src/widgets`.
- GitHub Actions release asset naming and `checksums.txt`.
- Documentation in `desktop/README.md`, `mobile/README.md`, and root `README.md`.

### Out of scope

- No database/D1 schema changes.
- No silent background installation on desktop or Android; the user confirms every install.
- No iOS self-installation or App Store integration.
- No OS-level installer (MSI/DMG/deb), code signing, or notarization. The desktop wizard is an in-app first-run wizard; the binary must be installed in a writable per-user location for self-update.
- No automatic rollback of application data.

### Assumptions

- The GitHub repository `kxngHADES/research-process` and its releases are public; the latest endpoint is `https://api.github.com/repos/kxngHADES/research-process/releases/latest`.
- Release builds inject the desktop version via existing `-X main.version=...` and the mobile version via `--dart-define=APP_VERSION=...` (default `0.1.0` for local builds).
- A dev build (`version == "dev"` on desktop, missing/invalid mobile version) may check and report an available release but will not self-install.
- Desktop release asset names: `research-process-desktop-linux-amd64.tar.gz`, `research-process-desktop-windows-amd64.tar.gz`, `research-process-desktop-macos.tar.gz`.
- Mobile release asset names: `research-process-mobile-android.apk`, `research-process-mobile-ios.zip` (unsigned reference build). `checksums.txt` contains `<sha256>  <filename>` lines.

## Design diagrams

### 1. Update lifecycle state machine

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Checking: launch auto-check / manual check
  Checking --> UpToDate: latest <= current
  Checking --> Available: latest > current
  Checking --> Error: network / HTTP / parse error
  Available --> Prompting: update available
  Prompting --> Idle: user chooses Later
  Prompting --> Downloading: desktop or Android user chooses Update now
  Prompting --> OpeningRelease: iOS user chooses Update now
  Downloading --> Verifying: download complete
  Downloading --> Error: network / size / disk error
  Verifying --> Installing: SHA-256 matches and archive is safe
  Verifying --> Error: checksum mismatch / unsafe archive
  Installing --> RestartRequired: desktop binary replaced
  Installing --> Installed: Android installer launched/completed
  Installing --> Error: replace / install failure
  OpeningRelease --> Idle: release page opened or dismissed
  RestartRequired --> Idle: user restarts later
  RestartRequired --> [*]: user restarts now
  Installed --> Idle: dialog closed
  Error --> Idle: user dismisses error
  UpToDate --> Idle: status dismissed or auto-check quiet
```

### 2. Desktop first-run setup wizard state machine

```mermaid
stateDiagram-v2
  [*] --> ReadingSettings
  ReadingSettings --> Authenticating: setup_complete = true
  ReadingSettings --> Welcome: settings missing, unreadable, or incomplete
  Welcome --> ServerConfig: Get started
  ServerConfig --> Testing: Test connection
  Testing --> ServerConfig: test failed (error shown)
  Testing --> ServerConfig: test succeeded (status shown)
  ServerConfig --> Saving: Finish with valid URL
  Saving --> Authenticating: save succeeded
  Saving --> ServerConfig: save failed (error shown)
  Authenticating --> ServerConfig: Reconfigure server
  Authenticating --> [*]: app exits
```

### 3. ERD (no D1 changes; local settings and external GitHub entities)

```mermaid
erDiagram
  APP_INSTANCE {
    string platform "desktop, android, ios"
    string current_version
  }
  APP_SETTINGS {
    bool setup_complete
    string api_base_url
    string api_port
    int schema_version
  }
  GITHUB_RELEASE {
    string tag_name PK
    string html_url
    string published_at
    string body
  }
  RELEASE_ASSET {
    string name PK
    string download_url
    int size_bytes
    string sha256
  }
  APP_INSTANCE ||--|| APP_SETTINGS : "desktop local JSON file"
  APP_INSTANCE ||--o{ GITHUB_RELEASE : "checks latest"
  GITHUB_RELEASE ||--o{ RELEASE_ASSET : contains
```

### 4. Data flow diagram

```mermaid
flowchart TD
  U[User] -->|first launch| WIZ[Desktop Setup Wizard]
  WIZ -->|validate URL| VAL[config.ValidateAPIBaseURL]
  VAL -->|valid| SAVE[config.SaveSettings]
  SAVE -->|atomic write 0600| FILE[(User config settings.json)]
  WIZ -->|Test connection| DASH[GET /api/dashboard]
  DASH -->|HTTP status| WIZ

  LAUNCH[Desktop / mobile launch] -->|read current version| SVC[Update service]
  SVC -->|GET /repos/.../releases/latest| GH[GitHub REST API]
  GH -->|tag, body, assets| SVC
  SVC -->|GET checksums.txt| GH
  SVC -->|UpdateInfo| UI[Update prompt / Settings]
  UI -->|desktop Update now| DL[Download tar.gz to temp]
  UI -->|Android Update now| OTA[ota_update download + sha256]
  UI -->|iOS Update now| BROWSER[Open release page in browser]
  DL -->|size + SHA-256 check + safe extract| STAGE[Stage new binary]
  STAGE -->|replace executable| RESTART[Prompt restart]
  OTA -->|checksum ok| ANDINST[Android package installer]
  CI[Release CI] -->|stable assets + checksums.txt| REL[GitHub Release]
  REL --> GH
```

## Skeleton plan and access points

| Access point | Kind | Input | Output |
| --- | --- | --- | --- |
| `desktop/main.go` startup | App entry | Local settings, env, `main.version` | Wizard → auth → dashboard; background update check |
| `config.ValidateAPIBaseURL(raw)` | Function | Raw URL string | Normalized URL or validation error |
| `config.LoadSettings(path)` / `config.SaveSettings(path, settings)` | Functions | JSON path / settings | Settings or not-found; atomic write result |
| `desktop/internal/update.Client.Check(ctx, currentVersion)` | Function | Context, current version | `UpdateInfo{Available, LatestVersion, Release, Asset, Checksum}` |
| `update.Client.DownloadAndStage(ctx, info, opts)` | Function | Update info, temp/staging paths | Staged binary path or error (size/SHA/path checks) |
| `update.Client.Apply(stagedPath)` | Function | Staged binary path | Restart-required / error (atomic replace with backup) |
| Desktop update UI | Fyne access point | Manual button and auto-check result | Prompt, progress dialog, restart/error dialog |
| Mobile `UpdateService.check(currentVersion)` | Dart method | Current version | `UpdateInfo?` or error |
| Mobile `UpdateController.check()` / `install()` | ChangeNotifier | User action | UI states: idle/checking/available/downloading/error |
| Mobile update dialog + Settings tile | Widget access point | Controller state | Update prompt, progress, release link, manual check |
| Release workflow assets | CI access point | Tag/version builds | Stable asset names + `checksums.txt` in GitHub Release |

## Build order

1. Desktop config: URL validation, settings load/save with user config directory, precedence rules, tests.
2. Desktop update core: GitHub latest client, semantic version comparison, platform asset selection, checksums, safe extraction, atomic apply, tests.
3. Desktop UI: first-run wizard, reconfigure action, auto/manual update check, progress/restart/error dialogs.
4. Mobile update core: release model/API client, checksums parsing, semver comparison, asset selection, tests.
5. Mobile UI: update controller, auto-check/prompt/progress dialog, Settings check/version tile; inject no-op for existing widget tests.
6. CI release workflow: stable asset names, flattened release directory, `checksums.txt`, `APP_VERSION` define for mobile; docs.

## Test plan

- **Go unit tests:** semantic version compare (v-prefix, invalid, newer/older/equal); asset selection per GOOS/GOARCH; checksum parsing and mismatch rejection; `http.Client` mock for release JSON, 404/network errors, size limit; tar.gz extraction rejects traversal/extra entries/oversized files; atomic apply replaces binary and cleans backup; URL validation; settings roundtrip, corrupt/missing file, file mode, process-env precedence.
- **Flutter unit tests (MockClient):** latest release parse; no update when equal/older; update when newer; Android APK selection + checksum lookup; missing checksums/404/malformed JSON errors; no install for invalid version.
- **Flutter widget tests:** injected fake update controller shows update prompt, Later dismisses, Update now triggers install, settings shows version/check action; existing auth/layout tests stay unchanged with injected service.
- **CI validation:** verify YAML syntax, release asset names match constants (`research-process-desktop-*`, `research-process-mobile-android.apk`, `checksums.txt`), checksums are generated before upload.
- **Local toolchain note:** Go and Flutter are not installed on this machine, so those test suites cannot be executed locally; report this limitation rather than claiming they passed.

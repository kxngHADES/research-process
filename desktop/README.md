# Research Process desktop

Native desktop client written in Go with [Fyne](https://fyne.io).

## Prerequisites

- Go 1.22+
- A C compiler (Fyne uses CGO)
  - Windows: MinGW-w64 (`gcc` on `PATH`)
  - macOS: Xcode command line tools
  - Linux: `gcc` and the X11/OpenGL development headers

## Environment

The app reads the shared [`.env`](../.env.example) at the repository root. It searches upward from the working directory (and the executable directory) for the nearest `.env`, and existing process environment variables always take precedence.

| Variable | Default | Usage |
| --- | --- | --- |
| `APP_NAME` | `Research Process` | Window title and header |
| `APP_ENV` | `development` | Environment badge/label |
| `API_BASE_URL` | `http://localhost:3000` | API endpoint for sign-in/registration and display |
| `API_PORT` | `3000` | API port shown in the form |

## Authentication

On launch the app shows Sign in / Register forms (`main.go`, `internal/api/client.go`). Registration and login call `POST {API_BASE_URL}/api/auth/register` and `/api/auth/login`, the same endpoints used by the web app. After signing in it shows the workspace with the signed-in username and a Sign out button. Password hashing happens server-side; credentials are sent over HTTP only to the configured API.

## Run

```bash
go mod tidy
go run .
```

Start the web API first (`npm run dev` at the repository root) or point `API_BASE_URL` at a deployed server.

## Test

```bash
go test ./...
```

## Package

Install the Fyne CLI once, then package for your target OS:

```bash
go install fyne.io/tools/cmd/fyne@latest
fyne package -os windows   # or darwin / linux
```

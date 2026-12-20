package config

import (
	"os"
	"path/filepath"
	"testing"
)

func TestFindEnvFileWalksUp(t *testing.T) {
	root := t.TempDir()
	if err := os.WriteFile(filepath.Join(root, ".env"), []byte("APP_NAME=From file\n"), 0o644); err != nil {
		t.Fatalf("write env file: %v", err)
	}

	nested := filepath.Join(root, "desktop", "internal")
	if err := os.MkdirAll(nested, 0o755); err != nil {
		t.Fatalf("create nested dir: %v", err)
	}

	previous, err := os.Getwd()
	if err != nil {
		t.Fatalf("get working dir: %v", err)
	}
	if err := os.Chdir(nested); err != nil {
		t.Fatalf("change working dir: %v", err)
	}
	t.Cleanup(func() {
		_ = os.Chdir(previous)
	})

	path, ok := findEnvFile()
	if !ok {
		t.Fatal("expected to find .env")
	}
	if want := filepath.Join(root, ".env"); path != want {
		t.Fatalf("found %q, want %q", path, want)
	}
}

func TestLoadUsesEnvironmentOverrides(t *testing.T) {
	t.Setenv("APP_NAME", "Env Name")
	t.Setenv("APP_ENV", "testing")
	t.Setenv("API_BASE_URL", "http://localhost:1234")
	t.Setenv("API_PORT", "1234")

	cfg := Load()

	if cfg.AppName != "Env Name" || cfg.AppEnv != "testing" || cfg.APIBaseURL != "http://localhost:1234" || cfg.APIPort != "1234" {
		t.Fatalf("unexpected config: %+v", cfg)
	}
}

func TestLoadFallsBackToDefaults(t *testing.T) {
	t.Setenv("APP_NAME", "")
	t.Setenv("APP_ENV", "")
	t.Setenv("API_BASE_URL", "")
	t.Setenv("API_PORT", "")

	cfg := Load()

	if cfg.AppName != "Research Process" || cfg.AppEnv != "development" || cfg.APIBaseURL != "http://localhost:3000" || cfg.APIPort != "3000" {
		t.Fatalf("unexpected defaults: %+v", cfg)
	}
}

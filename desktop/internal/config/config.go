package config

import (
	"os"
	"path/filepath"

	"github.com/joho/godotenv"
)

type Config struct {
	AppName    string
	AppEnv     string
	APIBaseURL string
	APIPort    string
}

func Load() Config {
	if path, ok := findEnvFile(); ok {
		_ = godotenv.Load(path)
	}

	return Config{
		AppName:    get("APP_NAME", "Research Process"),
		AppEnv:     get("APP_ENV", "development"),
		APIBaseURL: get("API_BASE_URL", "http://localhost:3000"),
		APIPort:    get("API_PORT", "3000"),
	}
}

func get(key, fallback string) string {
	value, ok := os.LookupEnv(key)
	if !ok || value == "" {
		return fallback
	}
	return value
}

func findEnvFile() (string, bool) {
	if dir, err := os.Getwd(); err == nil {
		if path, ok := searchUp(dir, 8); ok {
			return path, true
		}
	}

	if exe, err := os.Executable(); err == nil {
		if path, ok := searchUp(filepath.Dir(exe), 4); ok {
			return path, true
		}
	}

	return "", false
}

func searchUp(dir string, maxLevels int) (string, bool) {
	for level := 0; level <= maxLevels; level++ {
		candidate := filepath.Join(dir, ".env")
		if info, err := os.Stat(candidate); err == nil && !info.IsDir() {
			return candidate, true
		}

		parent := filepath.Dir(dir)
		if parent == dir {
			break
		}
		dir = parent
	}

	return "", false
}

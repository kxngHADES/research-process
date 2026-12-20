package api

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestLoginSuccess(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			t.Errorf("method = %s, want POST", r.Method)
		}
		if r.URL.Path != "/api/auth/login" {
			t.Errorf("path = %s, want /api/auth/login", r.URL.Path)
		}

		var body map[string]string
		if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
			t.Fatalf("decode body: %v", err)
		}
		if body["username"] != "ada" || body["password"] != "correct-horse" {
			t.Errorf("unexpected credentials: %v", body)
		}

		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(map[string]any{
			"user": map[string]any{"id": 7, "username": "ada"},
		})
	}))
	defer server.Close()

	user, err := NewClient(server.URL).Login(context.Background(), "ada", "correct-horse")
	if err != nil {
		t.Fatalf("login: %v", err)
	}
	if user.ID != 7 || user.Username != "ada" {
		t.Fatalf("unexpected user: %+v", user)
	}
}

func TestLoginFailureReturnsAPIError(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusUnauthorized)
		_ = json.NewEncoder(w).Encode(map[string]any{"error": "Invalid username or password."})
	}))
	defer server.Close()

	_, err := NewClient(server.URL).Login(context.Background(), "ada", "wrong")
	var apiErr *APIError
	if !errors.As(err, &apiErr) {
		t.Fatalf("expected *APIError, got %v", err)
	}
	if apiErr.StatusCode != http.StatusUnauthorized || apiErr.Message != "Invalid username or password." {
		t.Fatalf("unexpected error: %+v", apiErr)
	}
}

func TestRegisterHandlesTrailingSlash(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/api/auth/register" {
			t.Errorf("path = %s, want /api/auth/register", r.URL.Path)
		}
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusCreated)
		_ = json.NewEncoder(w).Encode(map[string]any{
			"user": map[string]any{"id": 1, "username": "ada"},
		})
	}))
	defer server.Close()

	user, err := NewClient(server.URL + "/").Register(context.Background(), "ada", "long-enough-password")
	if err != nil {
		t.Fatalf("register: %v", err)
	}
	if user.Username != "ada" {
		t.Fatalf("unexpected user: %+v", user)
	}
}

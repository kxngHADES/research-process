package main

import (
	"context"
	"fmt"
	"strings"
	"time"

	"fyne.io/fyne/v2"
	"fyne.io/fyne/v2/app"
	"fyne.io/fyne/v2/container"
	"fyne.io/fyne/v2/widget"

	"github.com/asg-studios/research-process/desktop/internal/api"
	"github.com/asg-studios/research-process/desktop/internal/config"
)

var version = "dev"

type desktopApp struct {
	window fyne.Window
	cfg    config.Config
	client *api.Client
}

func main() {
	cfg := config.Load()

	application := app.NewWithID("com.asgstudios.researchprocess")
	window := application.NewWindow(fmt.Sprintf("%s Desktop", cfg.AppName))
	window.Resize(fyne.NewSize(920, 640))
	window.CenterOnScreen()

	d := &desktopApp{
		window: window,
		cfg:    cfg,
		client: api.NewClient(cfg.APIBaseURL),
	}

	d.showAuth()
	window.ShowAndRun()
}

func (d *desktopApp) showAuth() {
	registering := false

	username := widget.NewEntry()
	username.SetPlaceHolder("Username")
	password := widget.NewPasswordEntry()
	password.SetPlaceHolder("Password")
	confirm := widget.NewPasswordEntry()
	confirm.SetPlaceHolder("Confirm password")

	confirmSection := container.NewVBox(
		widget.NewLabel("Confirm password"),
		confirm,
	)
	confirmSection.Hide()

	status := widget.NewLabel("Sign in with your username and password.")
	status.Wrapping = fyne.TextWrapWord

	submit := widget.NewButton("Sign in", nil)
	toggle := widget.NewButton("Need an account? Register", nil)

	setMode := func(register bool) {
		registering = register
		password.SetText("")
		confirm.SetText("")
		status.SetText("")
		if register {
			submit.SetText("Create account")
			toggle.SetText("Already have an account? Sign in")
			confirmSection.Show()
		} else {
			submit.SetText("Sign in")
			toggle.SetText("Need an account? Register")
			confirmSection.Hide()
		}
	}

	runAuth := func() {
		name := strings.TrimSpace(username.Text)
		secret := password.Text
		if name == "" || secret == "" {
			status.SetText("Username and password are required.")
			return
		}
		if registering && secret != confirm.Text {
			status.SetText("Passwords do not match.")
			return
		}

		isRegister := registering
		submit.Disable()
		toggle.Disable()
		status.SetText("Contacting the server...")

		go func() {
			var user api.User
			var err error
			if isRegister {
				user, err = d.client.Register(context.Background(), name, secret)
			} else {
				user, err = d.client.Login(context.Background(), name, secret)
			}

			fyne.Do(func() {
				submit.Enable()
				toggle.Enable()
				if err != nil {
					status.SetText(err.Error())
					return
				}
				if isRegister {
					username.SetText(user.Username)
					setMode(false)
					status.SetText("Account created. Sign in to continue.")
					return
				}
				d.showDashboard(user)
			})
		}()
	}

	submit.OnTapped = runAuth
	toggle.OnTapped = func() { setMode(!registering) }
	password.OnSubmitted = func(string) {
		if registering {
			d.window.Canvas().Focus(confirm)
			return
		}
		runAuth()
	}
	confirm.OnSubmitted = func(string) { runAuth() }

	title := widget.NewLabelWithStyle(d.cfg.AppName, fyne.TextAlignCenter, fyne.TextStyle{Bold: true})
	subtitle := widget.NewLabel("Sign in or register to use the desktop client.")
	subtitle.Alignment = fyne.TextAlignCenter

	fields := container.NewVBox(
		widget.NewLabel("Username"),
		username,
		widget.NewLabel("Password"),
		password,
		confirmSection,
	)

	card := widget.NewCard(
		"Account",
		"Shared with the web and mobile apps",
		container.NewVBox(fields, status, submit, toggle),
	)

	content := container.NewCenter(container.NewPadded(container.NewVBox(title, subtitle, card)))
	d.window.SetContent(content)
}

func (d *desktopApp) showDashboard(user api.User) {
	status := widget.NewLabel("Signed in as " + user.Username + ".")
	status.Wrapping = fyne.TextWrapWord

	copyButton := widget.NewButton("Copy API URL", func() {
		d.window.Clipboard().SetContent(d.cfg.APIBaseURL)
		status.SetText(fmt.Sprintf("Copied %s at %s.", d.cfg.APIBaseURL, time.Now().Format(time.Kitchen)))
	})

	signOutButton := widget.NewButton("Sign out", func() {
		d.showAuth()
	})

	configForm := widget.NewForm(
		widget.NewFormItem("Application", widget.NewLabel(d.cfg.AppName)),
		widget.NewFormItem("Environment", widget.NewLabel(d.cfg.AppEnv)),
		widget.NewFormItem("API base URL", widget.NewLabel(d.cfg.APIBaseURL)),
		widget.NewFormItem("API port", widget.NewLabel(d.cfg.APIPort)),
		widget.NewFormItem("Signed in as", widget.NewLabel(user.Username)),
	)

	header := container.NewVBox(
		widget.NewLabelWithStyle(d.cfg.AppName, fyne.TextAlignLeading, fyne.TextStyle{Bold: true}),
		widget.NewLabel("Desktop client · Go + Fyne · v"+version),
		widget.NewSeparator(),
	)

	body := container.NewVBox(
		widget.NewCard("Shared configuration", "Resolved from the repository root .env file.", configForm),
		widget.NewCard("Mobile companion", "The Flutter app in /mobile is tablet-ready and reads the same values.", widget.NewLabel("Build it with `--dart-define-from-file=../.env`.")),
	)

	footer := container.NewBorder(nil, nil, nil, container.NewHBox(copyButton, signOutButton), status)
	content := container.NewBorder(header, container.NewVBox(widget.NewSeparator(), footer), nil, nil, container.NewVScroll(body))

	d.window.SetContent(container.NewPadded(content))
}

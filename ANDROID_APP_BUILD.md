# NEXUS Android App

## Goal
One Android app named NEXUS containing both existing modules:
- NEXUS AI: `index.html`
- NEXUS CYBER: `cyber-command.html`
- Video Studio remains accessible from the same app.

## Build
The repository uses Capacitor 9.1.0. GitHub Actions workflow:
`.github/workflows/android-apk.yml`

On a main-branch change to app files, GitHub Actions:
1. Installs pinned Capacitor packages.
2. Copies the two modules and shared assets into `www/`.
3. Generates the Android project.
4. Builds an installable debug APK.
5. Uploads `app-debug.apk` as the `NEXUS-Android-debug` workflow artifact for 14 days.

Workflow run:
https://github.com/F4RHAN77/-nexus-ai/actions/workflows/android-apk.yml

## Important update behavior
- Frontend changes are included in a newly built APK. The debug workflow does not silently update an already-installed APK.
- Cloudflare Worker changes require a separate Worker deployment.
- A production release that can update an existing installation needs a stable signing key managed privately by the app owner. Never commit a keystore or passwords to this repository.
- The current CI output is a debug APK for testing, not a Play Store release.

## Backend compatibility
Capacitor Android uses the `https://localhost` WebView origin by default. The Worker source now permits this origin in addition to the GitHub Pages origin. The Worker source change is not proof that the live Worker has been redeployed; verify it before relying on APK API calls.

## Scope and known blockers
- Existing login, chat, history, and Worker code are reused; they still need end-to-end testing inside Android WebView.
- Kali Linux and Ubuntu launchers/workspaces have been removed. Cyber Command keeps only a clearly labelled, non-executing practice simulator and its authenticated learning assistant.
- The background-AI/OTP persistence pull request is not merged. It depends on a Cloudflare Queue and private Supabase service credentials; its branch also contains broader Worker changes that need security review before use.

# NEXUS CYBER COMMAND — Implementation Plan

## Product decisions

- Add Cyber Command as a separate module; preserve the existing NEXUS AI chat, authentication, history, and Worker behavior.
- Provide both a browser-based Practice Terminal and a real isolated Linux terminal.
- Offer Kali Linux and Ubuntu environments.
- Offer two selectable AI modes: Beginner-to-Advanced guided learning, and Advanced Cybersecurity Assistant.
- Make the module available to registered NEXUS AI users after security testing.
- Provide a dark hacker-style responsive interface for Android and desktop.
- Privacy goal: minimize collection and retention of IP/session metadata; do not promise complete IP invisibility.

## Architecture

1. Existing GitHub Pages frontend remains the main application.
2. Existing Cloudflare Worker remains the public API gateway and AI integration point.
3. Existing Supabase Auth remains the identity provider.
4. Practice Terminal runs only an allowlisted browser-side command simulator; it must never imply that simulated output came from a real shell.
5. Real terminal sessions run in a separate sandbox service, never inside the Cloudflare Worker and never on the application host.
6. Each user receives a separate, short-lived workspace with strict CPU, memory, storage, process, and session limits.
7. The sandbox gateway validates the Supabase access token server-side, derives the user identity from the verified token, and issues short-lived session credentials. The browser must never receive infrastructure secrets.

## Network and package policy

- Allow outbound access only to approved package registries/repositories (Kali, Ubuntu, PyPI, and public Git repositories) through a controlled egress proxy.
- Deny access to private, loopback, link-local, cloud metadata, and internal service address ranges.
- Deny arbitrary scanning or access to third-party systems; authorized labs must use explicit allowlisted targets.
- Apply bandwidth, download-size, process, and time limits.
- Do not expose host sockets, privileged containers, host mounts, Docker socket, or unrestricted capabilities to users.

## Privacy and data handling

- Use HTTPS/WSS; do not put access tokens in URLs.
- Avoid storing raw IP addresses in application logs; if short-term abuse controls require network metadata, restrict access and retention and document it.
- Keep terminal command history off by default unless the user explicitly enables saving it.
- Do not store secrets entered into the terminal.
- Provide clear session expiry and workspace cleanup behavior.

## Delivery phases

### Phase 1 — Frontend prototype
- Add a Cyber Command entry point and separate responsive page/panel.
- Build the visual dashboard, mode selector, OS selector, and Practice Terminal.
- Clearly label simulated commands and do not present the prototype as a real Linux shell.
- Keep the real-terminal connection disabled until the sandbox gateway exists.

### Phase 2 — Sandbox service
- Select a suitable Linux hosting provider and estimate costs.
- Build isolated Kali/Ubuntu images, per-user provisioning, session gateway, quotas, and cleanup.
- Complete isolation, egress, and abuse-control tests before opening access.

### Phase 3 — Auth and AI integration
- Reuse Supabase Auth; verify tokens on the server.
- Connect the existing AI service to the two Cyber AI modes with defensive, authorized-use boundaries.
- Keep sandbox credentials and infrastructure secrets server-side.

### Phase 4 — Security validation and rollout
- Test cross-user isolation, privilege boundaries, filesystem boundaries, network egress restrictions, token expiry, rate limits, and cleanup.
- Start with a restricted test cohort, then enable for all registered users only after the checks pass.
- Deploy through a reviewed pull request; do not change production Worker bindings or deploy a real terminal service until infrastructure is configured.

## Current status

- This plan is committed on a feature branch only.
- No production files, Worker configuration, Supabase schema, or live deployment have been changed.
- A real terminal is not available yet; it requires separate sandbox infrastructure.

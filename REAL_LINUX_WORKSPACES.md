# NEXUS CYBER — Real Kali + Ubuntu Workspace Deployment Specification

## Scope

Deliver two real, isolated Linux environments to authenticated NEXUS CYBER users:

- Kali Linux: one real terminal and one full remote graphical desktop.
- Ubuntu: one real terminal and one full remote graphical desktop.
- Each user's session is private and isolated from every other user's session.
- The current browser practice terminal remains explicitly labelled as a simulator. It must never be presented as a real shell.

## Current state (2026-12-07)

- The GitHub Pages frontend and Cloudflare Worker do not host Linux virtual machines.
- The current Kali/Ubuntu command terminal is a local JavaScript simulator.
- The desktop preview is visual-only.
- No sandbox provider, container host, VM cluster, remote desktop gateway, or session API is configured.
- Therefore real-session Start buttons must remain disabled until the infrastructure and security checks below are complete.

## Target architecture

1. **Frontend:** GitHub Pages / NEXUS Android WebView. It requests a session; it never receives provider credentials.
2. **Identity:** Supabase Auth. The gateway validates the access token with Supabase server-side and derives the user ID from the verified response.
3. **Workspace API:** a separately hosted backend, not the static Pages site and not the existing AI Worker. It authorizes create/status/stop/reset operations and enforces per-user quotas.
4. **Session scheduler:** selects a Kali or Ubuntu image, enforces capacity, and creates a short-lived isolated workload.
5. **Isolation runtime:** dedicated VM or microVM-backed sandbox. Use a hardened runtime (for example, Kata Containers or an equivalent microVM boundary) rather than trusting a shared privileged container.
6. **Terminal:** authenticated WebSocket or equivalent terminal gateway connected only to that user's workload.
7. **Desktop:** remote GUI exposed through a secured browser gateway (for example, noVNC over TLS or an equivalent remote desktop transport). Do not expose raw VNC/RDP ports to the public internet.
8. **Lifecycle:** sessions have idle and absolute timeouts, explicit Stop and Reset, ephemeral root disks, and automatic cleanup.

## Required isolation and security controls

- One workload and unique session identity per user; no shared writable home directories.
- Non-root workload user by default; no privileged containers, host mounts, Docker socket, host PID/network namespace, or host device access.
- CPU, RAM, disk, process-count, bandwidth, and session-duration quotas enforced server-side.
- Default-deny network egress. Permit only explicitly approved package mirrors through a controlled proxy when required.
- Block loopback, private, link-local, metadata-service, and internal control-plane destinations from workloads.
- No arbitrary inbound ports, public IPs, or user-controlled port forwarding.
- Apply authorized-learning policy: only designated training targets supplied by the lab; prohibit scanning or access to third-party systems.
- Short-lived, single-use session tickets bound to the authenticated user, OS image, and session ID.
- Do not place Supabase service-role keys, provider tokens, scheduler credentials, or signing secrets in frontend code, Git history, or browser storage.
- Rate-limit session creation; log security-relevant lifecycle events without storing terminal contents by default.
- Patch base images, pin image digests, scan images, and rebuild regularly.
- Provide a visible session timer and warning before automatic shutdown.

## Capacity and honest pilot sizing

- 300 registered accounts is not the same as 300 simultaneous desktops.
- Begin with one Kali and one Ubuntu prototype and test one active session at a time.
- Next, load-test a small concurrency tier (for example, 2–5 simultaneous sessions) and measure actual RAM, CPU, storage, bandwidth, and cost.
- Set the concurrency ceiling from measured capacity; queue or reject new sessions safely when full.
- A 300-concurrent-user service requires substantial always-on compute and is not realistically guaranteed at ₹0. Keep the initial prototype small and shut down idle workloads automatically.

## Implementation phases and acceptance gates

### Phase 1 — UI and architecture (in this branch)
- Show distinct Kali and Ubuntu cards.
- State clearly that each will include a real terminal and full remote desktop.
- Keep real Start controls disabled until a backend exists.
- Preserve the current simulator and label it accurately.

### Phase 2 — Infrastructure decision
- Choose a sandbox/VM hosting provider and region.
- Confirm pricing, data location, acceptable-use terms, VM/microVM support, network policy, and capacity.
- Create isolated staging infrastructure. Do not proceed without an explicit budget and provider credentials supplied through secure provider configuration.

### Phase 3 — Backend and scheduler
- Implement authenticated create/status/stop/reset APIs.
- Validate Supabase tokens server-side.
- Enforce per-user and global concurrency quotas, timeouts, and cleanup.
- Add signed, short-lived terminal and desktop connection tickets.

### Phase 4 — Kali and Ubuntu images
- Build separate, pinned images with non-root student accounts.
- Add a lightweight desktop environment and remote desktop agent to each image.
- Keep user data ephemeral initially; do not persist sessions across users.

### Phase 5 — Gateway integration
- Connect terminal and desktop through authenticated TLS gateways.
- Verify that a user cannot attach to another user's session or reuse an expired ticket.
- Verify mobile viewport, touch controls, reconnect behavior, and stop/reset from Android.

### Phase 6 — Security and release gate
- Test cross-user isolation, resource exhaustion, network egress restrictions, metadata/private-address blocking, session expiry, image patching, and cleanup.
- Run a limited invited pilot only after all critical tests pass.
- Enable the frontend Start buttons only when the production health check and authorization checks pass.

## Required secrets/configuration (server-side only)

- Workspace API base URL.
- Supabase project URL and publishable key for token verification flow (or trusted JWT verification configuration).
- Provider credentials / cluster access.
- Session-ticket signing key.
- Allowed package mirror and egress policy configuration.

Secrets belong in the hosting provider's secret manager, never in GitHub Pages or the Android bundle.

## Definition of done

A user can sign in, choose Kali or Ubuntu, start their own isolated session, open a real shell, open a real graphical desktop, stop/reset the session, and be prevented from accessing another user's session or unauthorized network targets. The service reports real capacity and quota state. Until then, the UI must continue to say **Not deployed**.

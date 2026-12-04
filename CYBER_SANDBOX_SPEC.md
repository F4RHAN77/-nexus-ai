# NEXUS CYBER COMMAND — Linux Sandbox Service Contract

Status: design contract only. No Linux host, container, microVM, terminal gateway, or sandbox API is currently deployed.

## 1. Purpose and boundaries

Provide authenticated, short-lived Kali Linux and Ubuntu learning workspaces for NEXUS AI users. The browser practice simulator remains available without this service. The real terminal UI must remain disabled until every launch gate in this document passes.

The service is for learning, defensive administration, local lab exercises, and work on systems the user owns or is explicitly authorized to test. It must not provide a general-purpose public attack platform.

## 2. Trust boundaries

- Keep the sandbox service separate from the Cloudflare Worker and GitHub Pages frontend.
- Validate Supabase access tokens on the sandbox control plane using Supabase's trusted JWKS / token verification flow. Never trust a user ID, role, image name, quota, or permission supplied by the browser.
- Derive the workspace owner from the verified token subject.
- Each session runs in its own disposable microVM or strongly isolated container. Prefer microVM isolation for public multi-user access.
- Never mount the host filesystem, Docker socket, container runtime socket, credentials, or another user's data.
- Do not run privileged containers, host networking, host PID namespace, or arbitrary device mounts.
- A terminal gateway issues short-lived, single-use session credentials after authorization. Do not expose the container's management port directly to the browser.
- Encrypt traffic in transit. Keep secrets server-side and rotate them.

## 3. Proposed control-plane API

All endpoints require a valid Supabase bearer token. Enforce CSRF/origin checks for browser session creation and strict request-size limits.

### POST /v1/sessions
Request:
```json
{ "distribution": "kali", "profile": "learning", "region": "auto" }
```
Server behavior:
- Allow only the enumerated distributions `kali` and `ubuntu` and approved immutable image digests.
- Create a fresh isolated workspace with no pre-existing user data.
- Apply CPU, RAM, disk, process-count, runtime, and bandwidth quotas.
- Return an opaque session ID, expiry, and short-lived terminal connection ticket.
- Never accept an arbitrary image, startup command, mount, port, or networking policy from the client.

### GET /v1/sessions/{sessionId}
Return only the caller's session state and expiry. Enforce owner checks on every request.

### POST /v1/sessions/{sessionId}/renew
Renew only within a fixed maximum lifetime and only if the user's quotas allow it.

### DELETE /v1/sessions/{sessionId}
Terminate the workspace, revoke tickets, and schedule ephemeral storage deletion.

### Terminal gateway
Use an authenticated WebSocket or equivalent interactive stream. Tickets must be short-lived, single-use, session-bound, and user-bound. The gateway must not accept arbitrary target hostnames or change the sandbox's network policy.

## 4. Network and package access

Default policy: deny all outbound traffic.

If package installation is enabled, route it through a controlled egress proxy that permits only approved operating-system package mirrors and explicitly approved public package registries/repositories. Start with signed distro repositories and a small allowlist; expand only after review.

- Deny access to loopback, private, link-local, multicast, reserved, and cloud metadata address ranges for IPv4 and IPv6.
- Resolve DNS through a controlled resolver; validate every resolved address and revalidate redirects and connection destinations to prevent DNS rebinding.
- Block direct DNS, arbitrary proxying, inbound listeners, port forwarding, and peer-to-peer tunnels.
- Do not offer unrestricted scanning of public IP ranges, arbitrary domains, or third-party systems.
- Lab targets, when added, must be intentionally vulnerable training targets on a private network shared only with that user's workspace.
- Log policy denials and security events without recording terminal secrets or full sensitive command input.

## 5. Resource and abuse controls

Initial conservative defaults (tune after load testing):
- One active real workspace per account.
- 30-minute idle timeout; 2-hour hard session lifetime.
- Small fixed CPU/RAM/disk quotas per workspace.
- Per-account and per-IP creation rate limits.
- Daily compute budget and concurrency cap.
- Automatic cleanup on expiry, disconnect timeout, quota violation, or abuse signal.
- No persistence by default. If user files are later supported, use encrypted per-user storage with explicit quotas and deletion controls.

## 6. Privacy

- Do not promise anonymity or invisibility. The service operator and infrastructure provider can process connection metadata needed for security and operations.
- Do not expose a user's home/public IP to other users. The egress gateway should be the visible outbound source.
- Keep per-user sessions and logs isolated. Restrict operational log access and define short retention.
- Never place access tokens, terminal tickets, secrets, or command output in analytics or public error messages.

## 7. Required launch gates

Do not enable the real terminal for users until all are complete:
1. Dedicated hosting account and isolated compute pool provisioned.
2. Image build pipeline pinned to reviewed image digests and patched regularly.
3. Token verification, ownership checks, and single-use terminal tickets tested.
4. Isolation tests cover cross-user filesystem/process/network access.
5. Egress tests cover IPv4/IPv6 private ranges, metadata endpoints, DNS rebinding, redirects, and direct-DNS bypass.
6. Quotas, idle cleanup, hard expiry, and abuse throttles verified under load.
7. Security review and incident-response/rollback plan completed.
8. Terms, privacy notice, age-appropriate acceptable-use rules, and support process published.
9. Staged internal test, then limited pilot; only then consider broader registered-user access.

## 8. Frontend integration contract

The current `cyber-command.html` must treat the real terminal as unavailable unless a trusted session-creation response is returned. Do not fake terminal output or fall back to a shell simulator while labelling it real.

The current browser-based practice terminal is local simulation only. The AI chat uses the existing authenticated NEXUS Worker and sends `cyberMode: "guided" | "advanced"`; this does not create a Linux session.

## 9. Deployment prerequisites

A real service still needs a hosting/provider decision, compute budget, DNS/TLS, secret management, monitoring, and an operator-controlled deployment. Until those exist, this file is a build contract—not a claim that a Linux environment is live.

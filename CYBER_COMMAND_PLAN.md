# NEXUS CYBER COMMAND — Current Scope

## Product scope
- Keep NEXUS AI chat, authentication, chat history, and Worker behavior unchanged.
- Keep Cyber Command as an optional cybersecurity-learning module.
- Keep one generic browser-based practice console with a small allowlist of simulated commands.
- Clearly label the console as a simulator; it does not execute shell commands or access device files.
- Do not provide Kali Linux or Ubuntu launchers, distro profiles, desktop previews, or real Linux sandbox sessions.
- Keep Guided and Advanced AI learning modes for defensive, authorized cybersecurity education.
- Preserve the existing NEXUS account session; do not add a separate Cyber login.

## Architecture and safety
- GitHub Pages hosts the frontend.
- Cloudflare Worker remains the AI gateway.
- Supabase Auth remains the identity provider.
- The practice console runs only local, allowlisted mock commands in the page.
- No Linux host, container, microVM, terminal gateway, or OS session is provisioned.
- Do not describe simulated output as coming from a real operating system.
- Do not offer unauthorized access, credential theft, phishing, stealth, destructive actions, or unrestricted third-party scanning.

## Current status
- Kali Linux and Ubuntu launch routes and visual profiles are removed from the product.
- The generic practice console and authenticated Cyber AI learning panel remain.
- The normal NEXUS AI chat and authentication flows are not changed by this scope.

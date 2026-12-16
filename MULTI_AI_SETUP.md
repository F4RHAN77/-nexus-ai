# NEXUS AI Multi-AI Gateway Setup

## What this adds
- Authenticated `GET /ai-models` catalog endpoint.
- Optional OpenRouter gateway for models whose catalog pricing reports zero prompt and completion cost.
- Automatic fallback to the existing Cloudflare Workers AI binding when OpenRouter is missing, rate-limited, or unavailable.
- Paid model IDs are rejected by the chat router; accepted choices are `openrouter/free` or model IDs ending in `:free`.
- Provider credentials remain server-side in Cloudflare Worker secrets.

## Required manual deployment steps
1. Deploy the updated `worker.js` code to the existing Cloudflare Worker named `nexus-ai`. A GitHub commit alone does not update the running Worker.
2. In Cloudflare Dashboard, open Workers & Pages > `nexus-ai` > Settings > Variables and Secrets.
3. Add a secret named `OPENROUTER_API_KEY` with an API key created by the project owner at https://openrouter.ai/keys.
4. Save and deploy the Worker.
5. Keep the existing `AI` binding and `MY_RATE_LIMITER` binding enabled. They provide the fallback and request protection.
6. Sign in to NEXUS AI and test the authenticated endpoint `GET https://nexus-ai.pagalkudi14447-6d9.workers.dev/ai-models`.

## Important limits
- OpenRouter is an aggregator, not a way to collect or merge private API tokens from unrelated accounts.
- The catalog endpoint lists only models whose published prompt and completion prices are both zero at lookup time. Free availability, provider rate limits, context limits, and eligibility can still change.
- The current chat route uses the OpenRouter free router by default when configured, then falls back to Cloudflare Workers AI. It does not create unlimited usage.
- Direct provider integrations (individual OpenAI, Gemini, Anthropic, DeepSeek credentials), multi-answer synthesis, per-user key vault, and a frontend model picker are separate follow-up tasks.
- Never put provider keys in `app.js`, `index.html`, public GitHub files, or browser local storage.

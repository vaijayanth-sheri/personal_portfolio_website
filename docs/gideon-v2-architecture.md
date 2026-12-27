# Gideon V2 — Architecture, Setup & Deployment Guide

Gideon V2 extends Gideon V1 (autonomous 2D portfolio companion) with **grounded conversational intelligence** powered by Google's Gemini API and the Markdown knowledge base in `gideon-knowledge/`, without introducing any external database, vector store, or dedicated backend service.

---

## 1. Architecture Overview

Gideon V1 (character rendering, finite-state machine, roaming, collision avoidance, cursor/scroll/zone awareness) remains **completely decoupled** from Gideon V2's AI layer. If the AI endpoint is unconfigured, offline, or rate-limited, Gideon V1 continues operating normally.

```text
Browser (React SPA)
├── GideonCompanion / GideonCharacter / GideonBubble  (V1 — untouched)
├── GideonChatPanel.jsx                               (V2 — live input, streaming UI, starters, reset)
└── src/gideon/
    ├── engine/InteractionManager.js                  (UI chat state + V2 wiring)
    └── chat/
        ├── sessionManager.js                         (Session-only in-memory history, no persistence)
        └── conversationController.js                 (Calls POST /api/gideon/chat via SSE streaming)
                │
                ▼  POST /api/gideon/chat (never contains API key)
Serverless Endpoint
├── Production: netlify/functions/gideon-chat.mjs     (Netlify Functions v2)
├── Local Dev:  vite.config.js middleware             (Serves /api/gideon/chat in `npm run dev`)
└── server/gideon/
    ├── chatHandler.mjs                               (Framework-agnostic SSE/JSON orchestrator)
    ├── securityLayer.mjs                             (Validation, length caps, rate limiting, error sanitization)
    ├── knowledgeLoader.mjs                           (Loads & caches gideon-knowledge/, excludes SolarOps360 & README)
    ├── retrievalEngine.mjs                           (Section-based chunking + weighted keyword/synonym retrieval)
    ├── promptConfig.mjs                              (Gideon personality, 3 modes, strict factual & exclusion rules)
    └── geminiProvider.mjs                            (Google Gemini REST API via x-goog-api-key header)
```

---

## 2. Knowledge Retrieval Design

- **Source of truth**: `gideon-knowledge/**/*.md`, bundled with the Netlify Function via `included_files = ["gideon-knowledge/**"]` in `netlify.toml`.
- **Strict exclusions**:
  - `README.md` (internal maintenance & audit inventory) is never indexed.
  - `projects/individual-projects/solarops-360.md` is excluded, and any line referencing `SolarOps360` is stripped before indexing.
- **Section-based chunking**: Each Markdown file is parsed for YAML frontmatter (`title`, `category`, `project_status`, `tags`) and split by headings (`#`, `##`, `###`) so retrieval returns focused sections rather than dumping the entire corpus.
- **Multi-document & follow-up retrieval**:
  - Scores sections using title phrase matching, tag/heading boosts, dampened term frequency, domain synonym expansion (`swm`, `cv`, `solar`, `grid`, `ev`, `sql`, etc.), and category intent hints.
  - Caps sections per document (up to 3 for top document, 2 for secondary documents, max ~7,500 chars) so multi-project questions pull context from multiple files.
  - Short follow-up questions automatically blend recent user turns from session history to keep retrieval on-topic.
- **Upgrade path**: `retrieveKnowledge(corpus, query, options)` exposes a clean modular interface so embedding/semantic retrieval can be added later without changing callers.

---

## 3. Environment Variables

All secrets are **server-side only** and must **never** be prefixed with `VITE_`.

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `GEMINI_API_KEY` | **Yes** | *(none)* | Google AI Studio API key (sent via `x-goog-api-key` header server-side only) |
| `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Configurable Gemini model ID so models can be swapped without code changes |
| `GIDEON_MAX_OUTPUT_TOKENS` | No | `650` | Output length cap to keep replies concise and protect free-tier token quota |
| `GIDEON_TEMPERATURE` | No | `0.45` | Balanced conversational tone with strong factual grounding |

---

## 4. Google AI Studio API Key Setup (Manual Step for Sheri)

1. Go to **Google AI Studio**: https://aistudio.google.com/apikey
2. Sign in with your Google account and click **Create API key**.
3. Copy the generated key.
4. **For local development**:
   - Copy `.env.example` to `.env.local` inside `personal_portfolio_website/`:
     ```env
     GEMINI_API_KEY=your_actual_api_key
     GEMINI_MODEL=gemini-3.5-flash-lite
     ```
   - `.env.local` is already listed in `.gitignore` and will never be committed.
   - Run `npm run dev` — the Vite dev middleware automatically serves `/api/gideon/chat` locally.
5. **For Netlify production**:
   - Open your site in the **Netlify Dashboard** → **Site configuration** → **Environment variables**.
   - Add `GEMINI_API_KEY` with your Google AI Studio key (scopes: Functions / Runtime).
   - Optionally add `GEMINI_MODEL` (defaults to `gemini-3.5-flash-lite`).
   - Trigger a new deploy (or push to `main`).

---

## 5. Deployment Instructions (Netlify)

`netlify.toml` and `public/_redirects` are already configured:
- `netlify/functions/gideon-chat.mjs` is automatically deployed by Netlify as a serverless function at `/api/gideon/chat`.
- `included_files = ["gideon-knowledge/**"]` ensures the Markdown knowledge base is packaged alongside the function.
- `/api/gideon/chat` is routed ahead of the SPA `/* -> /index.html` fallback.

No extra services, databases, or npm packages are required.

---

## 6. Free-Tier API Usage Considerations

With `gemini-3.5-flash-lite` on Google AI Studio's free tier:
- **Typical prompt size**: ~1,200–2,400 input tokens (system rules + 4–8 retrieved sections + recent session turns) and ~150–400 output tokens per reply.
- **Built-in protections**:
  - Client & server message length cap: **600 characters**.
  - Session history cap: **12 messages** (in-memory only, 30-minute idle reset).
  - Server-side sliding-window rate limit: **14 requests / minute** per IP/session.
  - Output token cap: **650 tokens**.
- **Quota monitoring**: Check live RPM/TPM/RPD usage in the Google AI Studio Rate Limits console (`https://aistudio.google.com/rate-limit`). If a visitor triggers a 429 quota error, Gideon displays a friendly rate-limit notice without exposing internal details.

---

## 7. Known Limitations

- **In-memory rate limiting**: Serverless rate limiting is per warm Netlify Function instance; it protects against bursts well for a personal portfolio, though it is not globally synchronized across cold starts.
- **Keyword-based retrieval**: Handles direct terms, synonyms, and follow-ups cleanly, but very abstract phrasing with zero keyword overlap may retrieve fewer sections (modularly upgradable to semantic retrieval later).
- **Session-only memory**: Conversations reset on page reload or browser close by design (no visitor tracking or database persistence).

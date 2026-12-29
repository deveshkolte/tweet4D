<div align="center">

# tweet4D

**A draft-only writing workbench for X/Twitter: tweet, thread, and reply drafts, a growth plan, and a transparent heuristic scorer built around X's published ranking structure.**

[![Live demo](https://img.shields.io/badge/demo-tweet4--d.vercel.app-black?logo=vercel)](https://tweet4-d.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-App%20Router-black?logo=next.js)](package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](tsconfig.json)
[![OpenRouter](https://img.shields.io/badge/LLM-OpenRouter-6E56CF)](https://openrouter.ai)
[![Tests](https://img.shields.io/badge/tests-none-lightgrey)](#limitations)

[Try it live](https://tweet4-d.vercel.app) · [screenshot](screenshot.png)

</div>

tweet4D turns a rough idea or an existing tweet into publishable drafts in your own voice. It never posts to X — you copy what you like and post it yourself.

Built with Next.js (App Router), React, TypeScript, Tailwind CSS, and OpenRouter. Free OpenRouter models work out of the box.

## Features

| Tab | What it does |
| --- | --- |
| **Tweet** | 5 draft variations from a topic or raw thought, with selectable hook styles and a 280-character counter. |
| **Reply** | 4 high-value reply drafts for someone else's tweet, with selectable intents (add insight, ask a question, respectfully disagree, add humor). |
| **Reply-back** | Drafts your follow-up replies when people comment on your post. |
| **Growth plan** | A concrete daily posting/replying routine tailored to your available time and persona. |
| **History** | Last 20 copied drafts with timestamps (see the storage caveat below). |
| **Best time** | Timezone-aware posting windows and timing tips for an AI/tech audience, computed in the browser. |

Also included:

- **Persona settings** — bio, niche, and tone (editable, with sensible defaults) used in every prompt so drafts sound like you.
- **Account analyzer** — paste a creator's tweets to get a breakdown of hooks, formats, topics, and tactics, plus 3 drafts in *your* voice that adapt the patterns.
- **Model picker** — a short curated list of free OpenRouter models.
- **Draft scoring** — every draft can be scored 0–100 with a visible breakdown and tips (next section).

## How scoring works (and what it is not)

X published the structure of its "For You" ranking pipeline (`xai-org/x-algorithm`):

```text
Final Score = Σ (weight × P(action))
```

The real system predicts each `P(action)` with a transformer. tweet4D cannot run that model, so `lib/algoScore.ts` uses **transparent text heuristics** that reward the same behaviours the ranking model is documented to reward and penalise what it filters:

- **Positive signals:** reply, repost, quote, share, follow author, profile click, favourite, dwell.
- **Negative signals:** not interested, mute author, report.

The score panel shows each heuristic's contribution and a linter that flags engagement bait, link/hashtag spam, and walls of text.

> **Honesty note:** the `x-algorithm` README confirms the formula structure, action names, and filters, but **does not publish exact numeric multipliers**. Figures often quoted online (27× for replies, 150× reply-loop, −50% for links, etc.) are community estimates. tweet4D's weights are tunable approximations for direction, not ground truth, and the score is not a prediction of your reach.

## Quick start

Requires Node.js 20+ and an [OpenRouter API key](https://openrouter.ai/keys) (free tier available).

```bash
git clone https://github.com/deveshkolte/tweet4D.git
cd tweet4D
npm install
cp .env.example .env.local
# add OPENROUTER_API_KEY to .env.local
npm run dev
```

Open http://localhost:3000.

### Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `OPENROUTER_API_KEY` | Yes (or paste a key in the UI) | Server-side key used for generation requests. |
| `OPENROUTER_DEFAULT_MODEL` | No | Overrides the default model (`openai/gpt-oss-120b:free`). |

### Deploying

Any Next.js host works (the live demo runs on Vercel). Set `OPENROUTER_API_KEY` in the host's environment settings.

## Architecture

```text
app/page.tsx              client shell: tabs, persona state, selected model
components/               TweetGenerator, ReplyGenerator, ReplyBackGenerator,
                          GrowthPlan, HistoryViewer, BestTime, DraftCard,
                          DraftScore, PersonaSettings, useGenerate hook
app/api/generate/route.ts POST: validates JSON + content type, per-IP rate limit,
                          builds the prompt and calls OpenRouter
app/api/score/route.ts    POST: heuristic scoring
app/api/history/route.ts  GET/POST: last 20 copied drafts (server filesystem)
lib/openrouter.ts         server-only OpenRouter client + free model list
lib/prompts.ts            prompt builders and persona formatting
lib/algoScore.ts          heuristic scorer + linter
lib/bestTime.ts           posting windows and timing tips
data/history.json         local history store
```

## Privacy and security notes

- **Server key stays on the server.** `OPENROUTER_API_KEY` is read only in `lib/openrouter.ts`, which is imported by API routes.
- **Your own key is optional and in-memory only.** If you paste a key in the settings panel, it stays in React state for that tab and is forwarded to the API route on each request; it is not written to disk or browser storage. On a shared or third-party deployment, prefer running your own instance.
- **Rate limiting is in-memory.** `/api/generate` limits requests per IP in a process-local `LRUCache`; limits reset on restart and are not shared across serverless instances.
- **History is filesystem-backed.** `/api/history` appends to `data/history.json` on the server. This works locally or on a single long-lived server. On serverless platforms such as Vercel the filesystem is not durable, so the History tab may appear empty or inconsistent there.
- **Security headers** (`nosniff`, `X-Frame-Options: DENY`, referrer policy, permissions policy) are set in `next.config.mjs`.
- **Prompt output is untrusted.** Drafts are rendered as text and may be wrong, generic, or hallucinated; review before posting.

## Limitations

- **No automated tests.** There is no unit, integration, or end-to-end test suite in this repository; `npm run build` and manual use are the current checks.
- **Draft-only.** No X/Twitter login, posting, scheduling, or analytics.
- **Free models are rate-limited and uneven in quality.** OpenRouter's free tiers change; if a model errors or output is weak, pick another model or add credits.
- **Scoring is heuristic.** See the honesty note above.
- **Single-user tool.** No accounts, auth, or multi-tenant isolation; persona lives in browser state.
- **Repository hygiene.** `lib/openrouter.ts.save` is a leftover backup file that is still tracked; ignore or delete it when you fork.

## Repository layout

```text
app/            pages, layout, global styles, API routes
components/     UI tabs and draft widgets
lib/            OpenRouter client, prompts, scorer, best-time helpers, draft parser
data/           history.json (local history storage)
public/         static assets
```

## License

No license file is included. The source is publicly visible, but all rights are reserved by the author — add a license if you intend others to reuse it.

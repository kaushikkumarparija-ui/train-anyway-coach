# TrainAnyway — App

**The mobile app for TrainAnyway, an AI fitness coach that adapts when life gets in the way instead of punishing missed days.**

This repository is the **installable React PWA**. The AI coach, workflows, database schema and product docs live in **[TrainAnyway](https://github.com/kaushikkumarparija-ui/TrainAnyway)**.

---

## Screens

- **Chat:** talk to your coach. Replies come back as text plus **session cards** (title, duration, intensity, exercises) that are ready to train from.
- **Plan:** this week's sessions, which adapt live when you tell the coach you're tired, short on time or travelling.
- **Progress:** a **weekly** consistency streak (two or more sessions a week, never a daily guilt streak) and your session history.
- **Settings:** connect **Telegram** to chat with the coach and get nudges outside the app, and set **quiet hours** when the coach won't message you.
- **Sign in:** passwordless magic-link email via Supabase Auth, plus a one-tap demo account.

## How it works

- The app **never calls an LLM directly.** Every message goes to an n8n webhook (`src/lib/webhook.ts`). There, a deterministic safety scan, the onboarding flow and the LLM coach produce `{ reply, cards }`.
- Supabase handles auth and data (profiles, plans, sessions, history), protected by Row Level Security.
- It's installable as a PWA (`public/manifest.webmanifest`), so it opens full screen in portrait mode like a native app.

## Tech stack

| Layer | Tech |
|---|---|
| Framework | React 19, TanStack Start / Router, Vite, TypeScript |
| UI | Tailwind CSS, shadcn/ui (Radix) |
| Data and auth | Supabase |
| AI backend | n8n webhooks → Groq / OpenRouter (see [TrainAnyway](https://github.com/kaushikkumarparija-ui/TrainAnyway)) |
| Built with | Lovable, then rewired to a dedicated Supabase project and the live n8n coach |

## Run locally

```bash
npm install
npm run dev
```

Set these in `.env`:

| Variable | Purpose |
|---|---|
| `VITE_SUPABASE_URL` | your Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase **anon** key (safe for the browser) |
| `VITE_N8N_CHAT_WEBHOOK` | URL of the WF1 chat-agent webhook |

Without the webhook, the app still runs and shows a "coach not configured" message.

## Project structure

```
src/
├── routes/
│   ├── auth.tsx            sign in
│   ├── _app.chat.tsx       coach chat
│   ├── _app.plan.tsx       weekly plan
│   ├── _app.progress.tsx   weekly streak and history
│   └── _app.settings.tsx   Telegram and quiet hours
├── components/             BottomNav, SessionCard, ui/
├── integrations/supabase/  client and auth middleware
└── lib/webhook.ts          coach webhook client
```

# Project AquaGrid — Smart Water Management & Conservation Platform for Jabalpur

AquaGrid is a full-stack civic water intelligence web application built for **Jabalpur, Madhya Pradesh**, covering supply monitoring, household water-usage analysis, leakage reporting with AI-assisted photo triage, hotspot intelligence, rainwater harvesting planning, a bilingual (English/Hindi) Gemini AI Water Assistant, and a protected Coordinator Operations Portal.

## Data Honesty & Provenance
- **Demonstration Data:** Initial locality schedules, tank indices, and 4 seed reports (`AQG-JBP-1001` – `1004`) are explicitly tagged as **Demonstration Data**. AquaGrid does not claim live integration with Jabalpur Municipal Corporation (JMC) SCADA or IMD sensors.
- **Citizen-Reported / User-Logged Data:** Submitted reports, usage logs, alert subscriptions, and community feedback are persisted separately via server-side API routes.

## Local Development Setup
1. Copy `.env.example` to `.env.local`:
   - `GEMINI_API_KEY` — Server-side Google Gemini API key (never prefixed with `VITE_` or `NEXT_PUBLIC_`).
   - `GEMINI_MODEL` — Defaults to `gemini-3.5-flash-lite`.
   - `COORDINATOR_ACCESS_CODE` — Server-verified passcode for the Coordinator Portal.
   - `SESSION_SECRET` — Random 32+ char HMAC secret for `HttpOnly` coordinator cookies.
2. Install dependencies and run dev server (serves both React frontend and `/api/*` routes):
   ```bash
   npm install
   npm run dev
   ```
3. Build for production:
   ```bash
   npm run build
   ```

## Vercel Deployment Notes
- Serverless API routes live in `api/` and are configured via `vercel.json`.
- For durable persistence across serverless cold starts on Vercel, connect an Upstash Redis / Vercel KV store and set `KV_REST_API_URL` and `KV_REST_API_TOKEN` in Vercel Project Environment Variables. Without those variables, serverless instances fall back to `/tmp/aquagrid-store.json` (ephemeral across cold starts).

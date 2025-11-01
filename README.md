# Auto YouTube Publisher

Daily agent that researches YouTube trends, generates a script with OpenAI, synthesizes TTS, renders a simple audiogram-like video via Shotstack, and uploads to YouTube.

## Quick start

1. Copy `.env.example` to `.env` and fill values:
   - `OPENAI_API_KEY`
   - `YOUTUBE_API_KEY`
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `YOUTUBE_REFRESH_TOKEN`
   - `SHOTSTACK_API_KEY`, `SHOTSTACK_ENDPOINT`
2. Install deps and run:

```bash
npm install
npm run dev
```

Visit http://localhost:3000 and click "Run pipeline now" to test.

## Deployment

This project includes `vercel.json` with a daily cron at 09:00 UTC hitting `/api/cron/daily`.

To deploy to Vercel (requires `VERCEL_TOKEN` env):

```bash
vercel deploy --prod --yes --token "$VERCEL_TOKEN" --name agentic-bc3f5a4a
```

Then verify:

```bash
curl https://agentic-bc3f5a4a.vercel.app
```

## Notes
- Upload will be skipped if YouTube OAuth creds are missing.
- Rendering depends on Shotstack; ensure your API key and endpoint are correct.
- The generated video is portrait, short, with title and text overlay.

# AI Resume Analyzer

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Add your Gemini credentials in `.env.local`:

```bash
GEMINI_API_KEY="your_gemini_api_key_here"
GEMINI_MODEL="gemini-pro"
```

3. Start the dev server:

```bash
npm run dev
```

If you set `GEMINI_API_KEY`, restart the dev server after creating `/.env.local`.

Open `http://localhost:3000`.

## Deployment (Vercel)

In your Vercel project settings, set:
- `GEMINI_API_KEY`
- (optional) `GEMINI_MODEL`

The API route is `POST /api/analyze`.

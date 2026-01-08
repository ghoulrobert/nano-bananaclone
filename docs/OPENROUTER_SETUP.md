# OpenRouter (Gemini 2.5 Flash Image) Setup

This project calls OpenRouter server-side via `app/api/generate/route.ts`.

## 1) Configure env

Edit `.env.local` and set:

- `OPENROUTER_API_KEY` (required)
- `OPENROUTER_SITE_URL` (optional)
- `OPENROUTER_SITE_TITLE` (optional)

Example is provided in `.env.example`.

## 2) Run

```bash
corepack pnpm dev
```

Then upload an image, enter a prompt, and click **Generate Now**.


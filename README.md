# UNSTUCK

Tell UNSTUCK what's going on, and it helps you find one small next step.

- `index.html` — the website (chat, microphone, voice, next-step box)
- `api/chat.js` — the AI backend (Vercel serverless function that calls the Claude API)
- `server.js` — optional, for running it on your own computer
- `package.json`, `.gitignore`, `.env.example` — project settings

## Deploy (website + backend together, free on Vercel)

1. **Get an API key.** Go to https://platform.claude.com, sign in, add billing credit, open **API Keys** and create a key. Copy it (starts with `sk-ant-`).
2. **Put the files in GitHub.** In your `Unstuck` repo click **Add file → Upload files**, drag in `index.html`, `package.json`, `server.js`, `README.md`, `.gitignore`, `.env.example` **and the `api` folder** (it must stay a folder: `api/chat.js`). Click **Commit changes**.
3. **Import into Vercel.** Go to https://vercel.com, sign up with GitHub, click **Add New… → Project**, choose `Unstuck`, click **Import**. Leave Framework Preset as **Other** and the build settings empty.
4. **Add the key.** Before deploying, open **Environment Variables** and add  
   Name: `ANTHROPIC_API_KEY`  Value: *your key*
5. Click **Deploy**. When it finishes you get a public link like `https://unstuck-xxxx.vercel.app`. Done.

Every future push to GitHub redeploys automatically. If you add or change the key later, go to **Settings → Environment Variables**, then **Deployments → ⋯ → Redeploy**.

## Run it on your computer (optional)

Needs Node.js 18+.

```
cp .env.example .env      # then put your real key in .env
node server.js
```

Open http://localhost:3000

## Options

| Variable | What it does |
|---|---|
| `ANTHROPIC_API_KEY` | Required. Your Claude API key. Never put it in `index.html`. |
| `ANTHROPIC_MODEL` | Optional. Defaults to `claude-haiku-5-5` (fast and cheap). |
| `ALLOWED_ORIGIN` | Only if the page is hosted elsewhere (e.g. `https://you.github.io`). Then also set `API_URL` in `index.html` to your full Vercel URL + `/api/chat`. |

## Troubleshooting

- **"Server is missing ANTHROPIC_API_KEY"** — add the variable in Vercel and redeploy.
- **"The AI service is unavailable"** — check the key is correct and your account has credit (Vercel → project → **Logs** shows the exact error).
- **Microphone doesn't work** — use Chrome, Edge or Safari, and allow microphone access. It needs `https://` (Vercel provides that).

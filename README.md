# UNSTUCK

Tell UNSTUCK what's going on, and it helps you find one small next step.

- `index.html` — the website (chat, microphone, voice, "what's in the way" panel, next-step card)
- `api/chat.js` — the UNSTUCK agent (calls the OpenAI API through the official SDK)
- `server.js` — the Node server (used on Railway and for running it on your computer)

## How the agent works

Each turn the agent returns a structured decision, not just a chat reply:

1. **Understand** — asks one targeted question at a time (at most ~3) to learn the goal and what stops the person starting.
2. **Diagnose** — names the blocker: unclear finish line, too big, unfamiliar, overwhelmed, fear/perfectionism, waiting on something, or low energy — and says it back so the person can correct it.
3. **One step** — a single 2–15 minute action that fits *that* blocker, with why it helps and a clear "done when".
4. **Check in** — "I did it" gets the next small step; "Too hard / doesn't fit" gets a smaller or different one.

The page sends the agent's own blocker and step back with the history, so it always knows what it already suggested.

## Deploy on Railway

1. In Railway, create a project from this GitHub repo and pick the branch to deploy.
2. Under **Variables** add `OPENAI_API_KEY` = your key.
3. Railway runs `npm install` and `npm start` (`node server.js`) automatically and sets `PORT`.
4. Under **Settings → Networking**, generate a domain.
- `package.json`, `.gitignore`, `.env.example` — project settings

## Deploy on Vercel (alternative)

1. **Get an API key.** Go to https://platform.openai.com, sign in, add billing credit, open **API keys** and create a key. Copy it (starts with `sk-`).
2. **Put the files in GitHub.** In your `Unstuck` repo click **Add file → Upload files**, drag in `index.html`, `package.json`, `server.js`, `README.md`, `.gitignore`, `.env.example` **and the `api` folder** (it must stay a folder: `api/chat.js`). Click **Commit changes**.
3. **Import into Vercel.** Go to https://vercel.com, sign up with GitHub, click **Add New… → Project**, choose `Unstuck`, click **Import**. Leave Framework Preset as **Other** and the build settings empty.
4. **Add the key.** Before deploying, open **Environment Variables** and add  
   Name: `OPENAI_API_KEY`  Value: *your key*
5. Click **Deploy**. When it finishes you get a public link like `https://unstuck-xxxx.vercel.app`. Done.

Every future push to GitHub redeploys automatically. If you add or change the key later, go to **Settings → Environment Variables**, then **Deployments → ⋯ → Redeploy**.

## Run it on your computer (optional)

Needs Node.js 18+.

```
npm install
cp .env.example .env      # then put your OpenAI key in .env
npm start
```

Open http://localhost:3000

## Options

| Variable | What it does |
|---|---|
| `OPENAI_API_KEY` | Required. Your OpenAI API key. Never put it in `index.html`. |
| `OPENAI_MODEL` | Optional. Defaults to `gpt-5.5`. Set `gpt-5.4-mini` to cut cost (it follows the quality rules less reliably). |
| `ALLOWED_ORIGIN` | Only if the page is hosted elsewhere (e.g. `https://you.github.io`). Then also set `API_URL` in `index.html` to your full Vercel URL + `/api/chat`. |

## Troubleshooting

- **"Server is missing OPENAI_API_KEY"** — add the variable in Vercel and redeploy.
- **"The AI service is unavailable"** — check the key is correct and your account has credit (Vercel → project → **Logs** shows the exact error).
- **Microphone doesn't work** — use Chrome, Edge or Safari, and allow microphone access. It needs `https://` (Vercel provides that).

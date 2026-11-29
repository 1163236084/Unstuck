# Putting UNSTUCK live: a guide you can follow on iPad

UNSTUCK has two parts:

| Part | File | Where it lives | What it does |
|---|---|---|---|
| Website | `index.html` | Your GitHub Pages repo | Everything you see and the voice interface |
| AI server | `worker.js` | A free Cloudflare Worker | Talks to the AI and turns voice recordings into text. Your API key stays here, never in the website. |

You can do every step below in Safari on iPad. It takes about 20 minutes.

> **Simplest option: Railway only (no Cloudflare needed).** If the site runs on Railway, `server.mjs` serves the website and the AI server together. In Railway → **Variables**, add `OPENAI_API_KEY` (your OpenAI key) and make sure `UNSTUCK_WORKER_URL` is **not** set. Chat and voice recording mode both run on OpenAI with that one key. Check `https://<your-railway-domain>/health` shows `"ai":"openai","transcribe":true`. The Cloudflare steps below are only for the GitHub Pages + Cloudflare setup.

---

## Part 1: Set up the AI server (Cloudflare Worker)

1. In Safari, go to **dash.cloudflare.com** and create a free account (or sign in).
2. In the left menu, open **Workers & Pages** (it may sit under "Compute"). Tap **Create**, then **Create Worker**, and choose the "Hello World" starter.
3. Name it `unstuck-ai` and tap **Deploy**.
4. Tap **Edit code**. Select all the starter code and delete it.
5. Open `worker.js` (the file I sent), select all, copy, and paste it into the Cloudflare editor. Tap **Deploy**.
6. Go back to the Worker's page and open **Settings → Bindings → Add → Workers AI**. Enter `AI` as the variable name and save.
   *Optional when you add an OpenAI key in step 7 (OpenAI then handles the iPad recording fallback too). Without a key, this binding gives you free speech-to-text and a free AI.*
7. **Recommended: use OpenAI for the best conversations.**
   - Go to **platform.openai.com**, add billing, and create an API key.
   - In your Worker, open **Settings → Variables and Secrets → Add**. Set the type to **Secret**, the name to `OPENAI_API_KEY`, paste the key as the value, then save and deploy.
   - Optional: add a **Text** variable `MODEL` to choose the model (default `gpt-5.5`; `gpt-5.4-mini` is cheaper but follows the coaching rules less reliably).
   - If you skip this step, UNSTUCK uses a free Llama model on Cloudflare instead. It works, but it's less sharp.
8. **Lock the server to your site.** In the same place, add a **Text** variable named `ALLOWED_ORIGINS` with your Pages address, for example `https://yourname.github.io`. Use only the domain, with no repo name and no slash at the end.
9. Copy your Worker's address (something like `https://unstuck-ai.yourname.workers.dev`). Open it in Safari with `/health` on the end. You should see:
   ```
   {"ok":true,"service":"unstuck","ai":"openai","transcribe":true}
   ```
   If `ai` says `workers-ai`, the free model is in use. If `transcribe` says `false`, step 6 is missing.

> Cloudflare sometimes renames menu items. If a label above doesn't match exactly, look for the closest one.

---

## Part 2: Replace index.html on GitHub

**Before you replace anything:** open your current `index.html` on GitHub and check it for things you want to keep, such as your name, team or WAICY credits, links, or analytics code. The new file is a complete replacement. If something is worth keeping, add it back afterward or send it to me and I'll merge it.

### Easiest way: upload the file

1. Tap the `index.html` file I sent, then **Save to Files**.
2. On github.com, open your repo and tap **Add file → Upload files**.
3. Choose `index.html` from Files. A file with the same name replaces the old one.
4. Write a commit message such as "UNSTUCK redesign" and tap **Commit changes**.

### Connect the website to your server

Pick one:

- **For everyone (recommended for judges):** In GitHub, open `index.html` and tap the ✏️ pencil to edit. Find this line near the top of the `<script>` section:
  ```js
  const DEFAULT_API_URL = '';
  ```
  Put your Worker address between the quotes, then commit:
  ```js
  const DEFAULT_API_URL = 'https://unstuck-ai.yourname.workers.dev';
  ```
- **Just this device:** Open your site, tap **Settings**, paste the address, and tap **Test connection**.

Wait 1–2 minutes for GitHub Pages to update, then open `https://yourname.github.io/your-repo/`. The badge at the top should say **AI connected**.

---

## Part 3: Test voice on iPad

1. Open the site in **Safari**.
2. Tap the big mic. When Safari asks for microphone access, tap **Allow**.
3. Safari's built-in speech recognition **needs Siri turned on**. You'll find it in the Settings app under Siri (called "Apple Intelligence & Siri" on newer iPadOS).
4. If Siri is off, or you're using Chrome on iPad, or you opened UNSTUCK from a Home Screen icon, UNSTUCK automatically switches to **recording mode**. It records your voice and the server converts it to text. You'll see a message, and you just tap the mic again.
5. Turn spoken replies on or off with the **Voice** button in the session header.

Settings → the diagnostics box shows exactly which voice features your device supports.

---

## Troubleshooting

| What you see | Fix |
|---|---|
| "Connect the AI" badge | Add the Worker address (Part 2, "Connect the website"). |
| "This website isn't allowed to use this server" | `ALLOWED_ORIGINS` doesn't match your site. It must be exactly `https://yourname.github.io`. |
| "The AI key on the server is invalid" | Re-create the `OPENAI_API_KEY` secret and check that your OpenAI account has billing set up. |
| "Speech recognition needs Siri turned on" | Turn on Siri, or make sure the server has `OPENAI_API_KEY` (or the Workers AI binding, step 6) so recording mode can take over. |
| "Microphone access is blocked" | In Safari, tap **aA** in the address bar → Website Settings → Microphone → Allow. |
| Changes don't show up | GitHub Pages can take a few minutes. Reload the page. |

---

## How it works (for your WAICY write-up)

- **An agent in four parts.** The AI's instructions define who it is (a calm guide for the gap between intention and action), where the walls are (crisis support, no doing the work for you, only safe and reversible steps, rules users can't override), what good looks like (one question at a time, steps of 2–25 minutes with a first move, never repeating finished work), and its tools.
- **Tools.** The AI can look up proven techniques for each kind of blocker in a built-in knowledge base (`get_unstick_technique`), and check which steps you've finished or got stuck on this session (`get_session_progress`) before choosing the next one.
- **Adaptive conversation.** Every turn sends the whole conversation to the AI. The AI returns a strict structured answer: its message, its current read of the blocker (with a confidence score), the conversation stage, suggested quick replies, and, when it knows enough, one next step with a time estimate and a "first 10 seconds" action. It isn't limited to preset categories, so it names the actual obstacle in its own words.
- **"I'm still stuck"** tells the AI the step failed. The AI is instructed never to repeat it and to rethink the blocker instead.
- **Voice** uses two real paths: the browser's Web Speech API, or MediaRecorder sending audio to the server, which turns it into text with OpenAI's speech-to-text (or Cloudflare's Whisper when no OpenAI key is set). The waveform is drawn from the live microphone signal whenever the browser allows it. Spoken replies use the browser's speech synthesis.
- **Security.** API keys live only in the Worker. The Worker validates and limits every request, checks which website is calling it, and sanitizes the AI's output before the page shows it.

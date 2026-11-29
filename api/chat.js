// UNSTUCK AI backend — a Vercel serverless function at /api/chat
// Needs the environment variable ANTHROPIC_API_KEY.
// Optional: ANTHROPIC_MODEL (default "claude-haiku-5-5"),
//           ALLOWED_ORIGIN (only needed if the page is hosted on a different domain).

const MODEL = process.env.ANTHROPIC_MODEL || "claude-haiku-5-5";
const MAX_MESSAGES = 20;      // how much conversation history is sent to the AI
const MAX_CHARS = 2000;       // max length of one message
const RATE_LIMIT = 20;        // requests per IP per minute (best effort)

const SYSTEM_PROMPT = `You are UNSTUCK, a warm, calm, practical coach. People come to you when they feel stuck — overwhelmed by a task, a decision, procrastination, a hard feeling, or not knowing where to start.

How you work:
- Keep replies short: 1–4 sentences, plain and friendly. No lists, no headings, no markdown.
- First understand. If you don't yet know what's going on, ask ONE gentle, specific question.
- Once you understand enough (usually after 1–2 exchanges), suggest ONE small, concrete next step the person can do in about 5–15 minutes. Make it specific to their situation, not generic advice.
- If they say they did the step, celebrate briefly and offer the next small step.
- If they say a step doesn't fit, offer a different, smaller one.
- Never lecture. Never give more than one step at a time.

Safety: if the person mentions wanting to hurt themselves or someone else, or being in danger, set the step aside. Respond with care, encourage them to contact local emergency services or a crisis line right now, or to reach out to someone they trust, and keep "nextStep" null.

Output format — respond with ONLY a JSON object, nothing before or after it:
{"reply": "<what you say to the person>", "nextStep": "<the one small next step, or null if you are still asking a question>"}
Do not repeat the step text inside "reply"; the app shows "nextStep" in its own box.`;

const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > RATE_LIMIT;
}

function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(obj));
}

async function readBody(req) {
  if (req.body !== undefined) {
    return typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body;
  }
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 100_000) throw new Error("Body too large");
  }
  return JSON.parse(raw || "{}");
}

// Keep only valid user/assistant turns, trimmed, alternating, starting with the user.
function cleanMessages(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const m of list.slice(-MAX_MESSAGES)) {
    if (!m || (m.role !== "user" && m.role !== "assistant")) continue;
    if (typeof m.content !== "string") continue;
    const content = m.content.trim().slice(0, MAX_CHARS);
    if (!content) continue;
    const prev = out[out.length - 1];
    if (prev && prev.role === m.role) prev.content += "\n" + content;
    else out.push({ role: m.role, content });
  }
  while (out.length && out[0].role !== "user") out.shift();
  return out;
}

function parseModelOutput(text) {
  const match = text.match(/\{[\s\S]*\}/);
  if (match) {
    try {
      const obj = JSON.parse(match[0]);
      const reply = typeof obj.reply === "string" ? obj.reply.trim() : "";
      const nextStep = typeof obj.nextStep === "string" && obj.nextStep.trim() &&
        obj.nextStep.trim().toLowerCase() !== "null" ? obj.nextStep.trim() : null;
      if (reply || nextStep) return { reply, nextStep };
    } catch (_) { /* fall through */ }
  }
  return { reply: text.trim(), nextStep: null };
}

export default async function handler(req, res) {
  const origin = process.env.ALLOWED_ORIGIN;
  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  }
  if (req.method === "OPTIONS") { res.statusCode = 204; return res.end(); }
  if (req.method !== "POST") return send(res, 405, { error: "Use POST." });

  if (!process.env.ANTHROPIC_API_KEY) {
    return send(res, 500, { error: "Server is missing ANTHROPIC_API_KEY." });
  }

  const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() ||
    req.socket?.remoteAddress || "unknown";
  if (rateLimited(ip)) return send(res, 429, { error: "Too many messages — please wait a minute." });

  let body;
  try { body = await readBody(req); } catch (_) { return send(res, 400, { error: "Invalid request." }); }

  const msgs = cleanMessages(body.messages);
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") {
    return send(res, 400, { error: "Please send a message." });
  }

  let system = SYSTEM_PROMPT;
  const turn = Number(body.turn) || 0;
  if (turn >= 3) {
    system += "\n\nYou have been talking for a few turns now. Unless there is a safety concern, include a concrete nextStep in this reply.";
  }

  try {
    const apiRes = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({ model: MODEL, max_tokens: 600, system, messages: msgs })
    });

    const data = await apiRes.json().catch(() => ({}));
    if (!apiRes.ok) {
      console.error("Anthropic API error", apiRes.status, JSON.stringify(data));
      return send(res, 502, { error: "The AI service is unavailable right now." });
    }

    const text = (data.content || [])
      .filter(b => b.type === "text")
      .map(b => b.text)
      .join("");
    return send(res, 200, parseModelOutput(text));
  } catch (err) {
    console.error("Request failed", err);
    return send(res, 502, { error: "Could not reach the AI service." });
  }
}

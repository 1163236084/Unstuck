// Optional: run UNSTUCK on your own computer for testing.
//   1. Put your key in a file named .env:   ANTHROPIC_API_KEY=sk-ant-...
//   2. Run:  node server.js
//   3. Open  http://localhost:3000
// You do NOT need this file on Vercel.

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));

// Tiny .env loader (no extra packages needed)
const envFile = path.join(dir, ".env");
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/i);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const { default: chat } = await import("./api/chat.js");
const PORT = process.env.PORT || 3000;

http.createServer(async (req, res) => {
  const url = req.url.split("?")[0];
  if (url === "/api/chat") return chat(req, res);
  if (url === "/" || url === "/index.html") {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.end(fs.readFileSync(path.join(dir, "index.html")));
  }
  res.statusCode = 404;
  res.end("Not found");
}).listen(PORT, () => console.log(`UNSTUCK running at http://localhost:${PORT}`));

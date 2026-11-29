import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import worker from './worker.js';

const page = await readFile(new URL('./index.html', import.meta.url));
const port = Number(process.env.PORT || 8080);
const publicDomain = process.env.RAILWAY_PUBLIC_DOMAIN;
const origin = publicDomain ? 'https://' + publicDomain : 'http://localhost:' + port;
const config = {
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  MODEL: process.env.MODEL,
  ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS || origin,
};
const upstream = process.env.UNSTUCK_WORKER_URL ? new URL(process.env.UNSTUCK_WORKER_URL) : null;
if (upstream && (upstream.protocol !== 'https:' || !upstream.hostname.endsWith('.workers.dev') || upstream.username || upstream.password)) {
  throw new Error('UNSTUCK_WORKER_URL must be an HTTPS workers.dev address.');
}
const endpoints = new Set(['/health', '/chat', '/transcribe', '/speak']);

createServer(async (incoming, outgoing) => {
  try {
    const path = incoming.url.split('?')[0];
    if ((path === '/' || path === '/index.html') && ['GET', 'HEAD'].includes(incoming.method)) {
      outgoing.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
      outgoing.end(incoming.method === 'HEAD' ? undefined : page);
      return;
    }
    if (!endpoints.has(path)) {
      outgoing.writeHead(404).end();
      return;
    }
    const chunks = [];
    let size = 0;
    const limit = path === '/transcribe' ? 9002000 : 120000;
    for await (const chunk of incoming) {
      size += chunk.length;
      if (size > limit) {
        outgoing.writeHead(413, { 'Content-Type': 'application/json' });
        outgoing.end(JSON.stringify({ error: 'too_large', message: 'That request is too large.' }));
        return;
      }
      chunks.push(chunk);
    }
    const request = new Request(new URL(path, origin), {
      method: incoming.method,
      headers: incoming.headers,
      body: ['GET', 'HEAD'].includes(incoming.method) ? undefined : Buffer.concat(chunks),
    });
    let reply;
    if (upstream) {
      // Forward only the origin and content type. Browser cookies stay on Railway.
      const headers = new Headers();
      for (const name of ['origin', 'content-type']) {
        if (request.headers.has(name)) headers.set(name, request.headers.get(name));
      }
      try {
        reply = await fetch(new URL(path, upstream.origin), {
          method: request.method,
          headers,
          body: request.body ? await request.arrayBuffer() : undefined,
          signal: AbortSignal.timeout(35000),
          redirect: 'error',
        });
      } catch {
        outgoing.writeHead(502, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
        outgoing.end(JSON.stringify({ error: 'worker_unreachable', message: 'The AI server did not answer. Please try again.' }));
        return;
      }
    } else {
      reply = await worker.fetch(request, config);
    }
    const headers = Object.fromEntries(reply.headers);
    // Fetch may decode a compressed response before it reaches this server.
    delete headers['content-encoding'];
    delete headers['content-length'];
    delete headers['transfer-encoding'];
    outgoing.writeHead(reply.status, headers);
    outgoing.end(Buffer.from(await reply.arrayBuffer()));
  } catch {
    outgoing.writeHead(500, { 'Content-Type': 'application/json' });
    outgoing.end(JSON.stringify({ error: 'server_error', message: 'The server could not finish your request.' }));
  }
}).listen(port, '0.0.0.0', () => console.log('UNSTUCK listening on port', port));

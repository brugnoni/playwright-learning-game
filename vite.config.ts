import { defineConfig, type Plugin } from 'vite';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { level1 } from './src/challenges.ts';
import { clearRuns, runChallenge } from './src/runner.ts';

const maxBodyChars = 100_000;

// The run endpoint executes code on this machine, so it only accepts requests from the game's own page.
async function handleRun(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const reply = (status: number, body: unknown) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(body));
  };
  if (req.method !== 'POST') return reply(405, { error: 'Use POST.' });
  if (req.headers.origin !== `http://${req.headers.host}`) return reply(403, { error: 'Cross-origin requests are not allowed.' });

  // Decode as one stream so a character split across chunks stays intact, and read to the end so a 413 reply is not lost.
  req.setEncoding('utf8');
  let raw = '';
  let tooLong = false;
  for await (const chunk of req) {
    if (!tooLong) raw += chunk;
    tooLong ||= raw.length > maxBodyChars;
  }
  if (tooLong) return reply(413, { error: 'Code is too long.' });
  let body: { challengeId?: unknown; code?: unknown } | null;
  try {
    body = JSON.parse(raw);
  } catch {
    return reply(400, { error: 'Body is not valid JSON.' });
  }
  if (typeof body !== 'object' || body === null) return reply(400, { error: `Body must be a JSON object, got ${raw.slice(0, 40)}.` });
  const challenge = level1.find((c) => c.id === body.challengeId);
  if (!challenge) return reply(400, { error: `Unknown Challenge: ${String(body.challengeId)}` });
  if (typeof body.code !== 'string') return reply(400, { error: `code must be a string, got ${typeof body.code}.` });

  reply(200, await runChallenge(challenge, body.code));
}

const runEndpoint: Plugin = {
  name: 'run-endpoint',
  async configureServer(server) {
    await clearRuns();
    server.middlewares.use('/api/run', (req, res, next) => {
      handleRun(req, res).catch(next);
    });
  },
};

export default defineConfig({
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  plugins: [runEndpoint],
});

import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function loadEnvFile(): void {
  const envPath = join(process.cwd(), '.env');
  if (!existsSync(envPath)) return;
  const content = readFileSync(envPath, 'utf-8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    const value = line.slice(eqIndex + 1).trim();
    if (key && !(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadEnvFile();

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

app.use(express.json({ limit: '4kb' }));

app.post('/api/page-access', async (req, res) => {
  const email = process.env['SUPABASE_AUTH_EMAIL'];
  const password = process.env['SUPABASE_AUTH_PASSWORD'];
  const apiKey = process.env['SUPABASE_ANON_KEY'];
  if (!email || !password || !apiKey) {
    res.status(503).json({ error: 'Page access logging is not configured' });
    return;
  }

  const content = req.body?.content;
  if (!content || typeof content.country !== 'string' || typeof content.country_code !== 'string' || typeof content.accessed_at !== 'string') {
    res.status(400).json({ error: 'Invalid page access payload' });
    return;
  }

  try {
    const authResponse = await fetch('https://tgatxvbdlzvsdaniilte.supabase.co/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: { apikey: apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!authResponse.ok) {
      res.status(502).json({ error: 'Supabase authentication failed' });
      return;
    }
    const auth = (await authResponse.json()) as { access_token?: string };
    if (!auth.access_token) {
      res.status(502).json({ error: 'Supabase did not return an access token' });
      return;
    }

    const insertResponse = await fetch('https://tgatxvbdlzvsdaniilte.supabase.co/rest/v1/Android-Notifications', {
      method: 'POST',
      headers: {
        apikey: apiKey,
        Authorization: `Bearer ${auth.access_token}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({ service: 'Quimitronica', content }),
    });
    if (!insertResponse.ok) {
      res.status(502).json({ error: 'Supabase insert failed' });
      return;
    }
    res.status(204).end();
  } catch {
    res.status(502).json({ error: 'Page access logging failed' });
  }
});

/**
 * Example Express Rest API endpoints can be defined here.
 * Uncomment and define endpoints as necessary.
 *
 * Example:
 * ```ts
 * app.get('/api/{*splat}', (req, res) => {
 *   // Handle API request
 * });
 * ```
 */

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);

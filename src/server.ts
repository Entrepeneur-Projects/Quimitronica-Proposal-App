import { AngularAppEngine, createRequestHandler } from '@angular/ssr';
import {
  getAllowedHosts,
  getContext,
  getTrustProxyHeaders,
} from '@netlify/angular-runtime/app-engine.js';

const MAX_BODY_BYTES = 4 * 1024;
const SOURCE_URL = 'https://agent-6b309db0529efa1--quimitronica-proposal-app.netlify.app/';

// On Netlify the variables come from the project settings. Locally, `ng serve` reads them from .env.
try {
  process.loadEnvFile();
} catch {
  // No .env file available.
}

const angularApp = new AngularAppEngine({
  allowedHosts: getAllowedHosts(),
  trustProxyHeaders: getTrustProxyHeaders(),
});

interface PageAccessPayload {
  content?: {
    country?: unknown;
    country_code?: unknown;
    accessed_at?: unknown;
  };
}

async function handlePageAccess(request: Request): Promise<Response> {
  const email = process.env['SUPABASE_AUTH_EMAIL'];
  const password = process.env['SUPABASE_AUTH_PASSWORD'];
  const apiKey = process.env['SUPABASE_ANON_KEY'];
  if (!email || !password || !apiKey) {
    return Response.json({ error: 'Page access logging is not configured' }, { status: 503 });
  }

  const rawBody = await request.arrayBuffer();
  if (rawBody.byteLength > MAX_BODY_BYTES) {
    return Response.json({ error: 'Page access payload is too large' }, { status: 413 });
  }

  let body: PageAccessPayload;
  try {
    body = JSON.parse(new TextDecoder().decode(rawBody)) as PageAccessPayload;
  } catch {
    return Response.json({ error: 'Invalid page access payload' }, { status: 400 });
  }

  const rawContent = body?.content;
  if (
    !rawContent ||
    typeof rawContent.country !== 'string' ||
    typeof rawContent.country_code !== 'string' ||
    typeof rawContent.accessed_at !== 'string'
  ) {
    return Response.json({ error: 'Invalid page access payload' }, { status: 400 });
  }

  const content = {
    country: rawContent.country,
    country_code: rawContent.country_code,
    accessed_at: rawContent.accessed_at,
    source: SOURCE_URL,
  };

  try {
    const authResponse = await fetch(
      'https://tgatxvbdlzvsdaniilte.supabase.co/auth/v1/token?grant_type=password',
      {
        method: 'POST',
        headers: { apikey: apiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      },
    );
    if (!authResponse.ok) {
      return Response.json({ error: 'Supabase authentication failed' }, { status: 502 });
    }
    const auth = (await authResponse.json()) as { access_token?: string };
    if (!auth.access_token) {
      return Response.json({ error: 'Supabase did not return an access token' }, { status: 502 });
    }

    const insertResponse = await fetch(
      'https://tgatxvbdlzvsdaniilte.supabase.co/rest/v1/Android-Notifications',
      {
        method: 'POST',
        headers: {
          apikey: apiKey,
          Authorization: `Bearer ${auth.access_token}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({
          service: 'Quimitronica',
          source: SOURCE_URL, // Si la tabla Android-Notifications no tiene columna `source`, borra esta línea
          content,
        }),
      },
    );
    if (!insertResponse.ok) {
      return Response.json({ error: 'Supabase insert failed' }, { status: 502 });
    }
    return new Response(null, { status: 204 });
  } catch {
    return Response.json({ error: 'Page access logging failed' }, { status: 502 });
  }
}

/**
 * Entry point used by Netlify's Angular runtime, which looks for this exact export name.
 * Static files and prerendered pages are served by the CDN and never reach this handler.
 */
export async function netlifyAppEngineHandler(request: Request): Promise<Response> {
  const { pathname } = new URL(request.url);
  if (request.method === 'POST' && pathname === '/api/page-access') {
    return handlePageAccess(request);
  }

  const response = await angularApp.handle(request, getContext());
  return response ?? new Response('Not found', { status: 404 });
}

/**
 * Request handler used by the Angular CLI (dev server and during build).
 */
export const reqHandler = createRequestHandler(netlifyAppEngineHandler);

import { errorResponse, jsonResponse, type Env } from './_shared';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  let db: 'connected' | 'unbound' | 'error' = 'unbound';

  if (env.DB) {
    try {
      const row = await env.DB.prepare('SELECT 1 AS ok').first<{ ok: number }>();
      db = row && row.ok === 1 ? 'connected' : 'error';
    } catch {
      db = 'error';
    }
  }

  const cf = (request as Request & { cf?: { colo?: string } }).cf;
  return jsonResponse(
    {
      status: 'ok',
      db,
      colo: cf?.colo ?? 'local',
      timestamp: new Date().toISOString(),
    },
    200,
    { 'Cache-Control': 'no-store' }
  );
};

export const onRequest: PagesFunction<Env> = async () => {
  return errorResponse(405, 'METHOD_NOT_ALLOWED', 'Method not allowed.', { Allow: 'GET' });
};

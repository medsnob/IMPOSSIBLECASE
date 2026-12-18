import { errorResponse, type Env } from './_shared';

const ALLOWED_EXACT_ORIGINS = new Set([
  'https://www.readimpossiblecase.com',
  'https://readimpossiblecase.com',
]);

function isAllowedOrigin(origin: string | null): boolean {
  if (!origin) return false;
  if (ALLOWED_EXACT_ORIGINS.has(origin)) return true;
  if (/^https:\/\/[a-z0-9-]+\.pages\.dev$/i.test(origin)) return true;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) return true;
  return false;
}

function resolveRequestOrigin(request: Request): string | null {
  const origin = request.headers.get('Origin');
  if (origin) return origin;
  const referer = request.headers.get('Referer');
  if (!referer) return null;
  try {
    return new URL(referer).origin;
  } catch {
    return null;
  }
}

function withApiSecurityHeaders(res: Response): Response {
  const out = new Response(res.body, res);
  out.headers.set('X-Content-Type-Options', 'nosniff');
  out.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  out.headers.set('X-Frame-Options', 'DENY');
  if (!out.headers.has('Content-Type')) {
    out.headers.set('Content-Type', 'application/json; charset=utf-8');
  }
  return out;
}

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request } = context;

  if (request.method.toUpperCase() === 'POST') {
    const reqOrigin = resolveRequestOrigin(request);
    if (!isAllowedOrigin(reqOrigin)) {
      return withApiSecurityHeaders(
        errorResponse(403, 'FORBIDDEN_ORIGIN', 'Cross-origin POST requests are not allowed.')
      );
    }
  }

  try {
    const response = await context.next();
    return withApiSecurityHeaders(response);
  } catch (err) {
    console.error('[api error]', err);
    return withApiSecurityHeaders(
      errorResponse(500, 'INTERNAL_ERROR', 'Internal server error.')
    );
  }
};

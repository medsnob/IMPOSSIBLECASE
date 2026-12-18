export interface Env {
  DB?: D1Database;
  RATE_LIMIT_SALT?: string;
}

export const POLL_ALLOWLIST = {
  'wide-awake': {
    q1: ['A', 'B'] as const,
    q2: ['A', 'B', 'C'] as const,
    ledger_hyp: ['A', 'B', 'C'] as const,
  },
  'bullet-with-no-exit': {
    q2: ['A', 'B'] as const,
    q3: ['A', 'B'] as const,
    q4: ['A', 'B'] as const,
    ledger_hyp: ['A', 'B', 'C'] as const,
  },
} as const;

export type IssueSlug = keyof typeof POLL_ALLOWLIST;

export function isValidIssueSlug(slug: unknown): slug is IssueSlug {
  return typeof slug === 'string' && Object.prototype.hasOwnProperty.call(POLL_ALLOWLIST, slug);
}

export function getAllowedOptions(issue: IssueSlug, questionId: string): readonly string[] | null {
  const questions = POLL_ALLOWLIST[issue] as Record<string, readonly string[]>;
  if (!Object.prototype.hasOwnProperty.call(questions, questionId)) {
    return null;
  }
  return questions[questionId];
}

export function jsonResponse(
  body: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...extraHeaders,
    },
  });
}

export function errorResponse(
  status: number,
  code: string,
  message: string,
  extraHeaders: Record<string, string> = {}
): Response {
  return jsonResponse(
    { error: { code, message } },
    status,
    {
      'Cache-Control': 'no-store',
      ...extraHeaders,
    }
  );
}

export async function readJsonBody<T>(
  request: Request,
  maxBytes: number
): Promise<{ ok: true; data: T } | { ok: false; status: number; code: string; message: string }> {
  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return { ok: false, status: 400, code: 'BAD_REQUEST', message: 'Unable to read request body.' };
  }

  const byteLen = new TextEncoder().encode(raw).byteLength;
  if (byteLen > maxBytes) {
    return {
      ok: false,
      status: 413,
      code: 'PAYLOAD_TOO_LARGE',
      message: `Request body exceeds ${maxBytes} bytes.`,
    };
  }

  try {
    const data = JSON.parse(raw) as T;
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return { ok: false, status: 400, code: 'INVALID_JSON', message: 'Expected a JSON object.' };
    }
    return { ok: true, data };
  } catch {
    return { ok: false, status: 400, code: 'INVALID_JSON', message: 'Malformed JSON body.' };
  }
}

export async function hashIpDaily(request: Request, salt = ''): Promise<string> {
  const cfIp = request.headers.get('CF-Connecting-IP')?.trim();
  const forwarded = request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim();
  const ip = cfIp || forwarded || '127.0.0.1';
  const day = new Date().toISOString().slice(0, 10);
  const input = new TextEncoder().encode(`${ip}|${day}|${salt}`);
  const digest = await crypto.subtle.digest('SHA-256', input);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function enforceRateLimit(
  db: D1Database,
  ipHash: string,
  scope: string,
  maxHits: number,
  windowSeconds: number
): Promise<{ allowed: true } | { allowed: false; retryAfter: number }> {
  const nowSec = Math.floor(Date.now() / 1000);
  const hourBucket = new Date(nowSec * 1000).toISOString().slice(0, 13);
  const bucket = `${scope}:${hourBucket}`;
  const expiresAt = nowSec + windowSeconds;

  // Opportunistic expired-row cleanup to keep rate_limits compact.
  await db.prepare('DELETE FROM rate_limits WHERE expires_at < ?1').bind(nowSec).run();

  const row = await db
    .prepare(
      `INSERT INTO rate_limits (ip_hash, bucket, hits, expires_at)
       VALUES (?1, ?2, 1, ?3)
       ON CONFLICT(ip_hash, bucket)
       DO UPDATE SET hits = rate_limits.hits + 1
       RETURNING hits, expires_at`
    )
    .bind(ipHash, bucket, expiresAt)
    .first<{ hits: number; expires_at: number }>();

  if (row && row.hits > maxHits) {
    return { allowed: false, retryAfter: Math.max(1, row.expires_at - nowSec) };
  }

  return { allowed: true };
}

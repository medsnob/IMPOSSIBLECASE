import {
  enforceRateLimit,
  errorResponse,
  hashIpDaily,
  isValidIssueSlug,
  jsonResponse,
  readJsonBody,
  type Env,
} from './_shared';

interface SubmissionPayload {
  kind?: unknown;
  issueSlug?: unknown;
  message?: unknown;
  contact?: unknown;
  website?: unknown;
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.DB) {
    return jsonResponse(
      {
        unavailable: true,
        error: {
          code: 'SERVICE_UNAVAILABLE',
          message: 'Submissions database is not configured yet.',
        },
      },
      503,
      { 'Cache-Control': 'no-store' }
    );
  }

  const parsed = await readJsonBody<SubmissionPayload>(request, 8192);
  if (!parsed.ok) {
    return errorResponse(parsed.status, parsed.code, parsed.message);
  }

  const { kind, issueSlug, message, contact, website } = parsed.data;

  // Silent honeypot drop: bots filling hidden `website` get 201 without DB write.
  if (typeof website === 'string' && website.trim().length > 0) {
    return jsonResponse({ ok: true, id: 0 }, 201, { 'Cache-Control': 'no-store' });
  }

  if (kind !== 'erratum' && kind !== 'case_tip') {
    return errorResponse(400, 'INVALID_KIND', 'Kind must be erratum or case_tip.');
  }

  const normalizedMessage = typeof message === 'string' ? message.trim() : '';
  if (normalizedMessage.length < 10 || normalizedMessage.length > 2000) {
    return errorResponse(
      400,
      'INVALID_MESSAGE',
      'Message must be between 10 and 2000 characters.'
    );
  }

  let normalizedIssue: string | null = null;
  if (issueSlug !== undefined && issueSlug !== null && issueSlug !== '') {
    if (!isValidIssueSlug(issueSlug)) {
      return errorResponse(400, 'INVALID_ISSUE', 'Unknown issueSlug.');
    }
    normalizedIssue = issueSlug;
  }

  let normalizedContact: string | null = null;
  if (contact !== undefined && contact !== null && contact !== '') {
    if (typeof contact !== 'string' || contact.trim().length > 160) {
      return errorResponse(400, 'INVALID_CONTACT', 'Contact must be 160 characters or fewer.');
    }
    normalizedContact = contact.trim();
  }

  const ipHash = await hashIpDaily(request, env.RATE_LIMIT_SALT);
  const limit = await enforceRateLimit(env.DB, ipHash, 'submissions', 5, 3600);
  if (!limit.allowed) {
    return errorResponse(
      429,
      'RATE_LIMITED',
      'Too many submissions. Please try again later.',
      { 'Retry-After': String(limit.retryAfter) }
    );
  }

  const nowIso = new Date().toISOString();
  const result = await env.DB
    .prepare(
      `INSERT INTO submissions (kind, issue_slug, message, contact, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5)`
    )
    .bind(kind, normalizedIssue, normalizedMessage, normalizedContact, nowIso)
    .run();

  return jsonResponse(
    { ok: true, id: result.meta.last_row_id ?? 0 },
    201,
    { 'Cache-Control': 'no-store' }
  );
};

export const onRequest: PagesFunction<Env> = async () => {
  return errorResponse(405, 'METHOD_NOT_ALLOWED', 'Method not allowed.', { Allow: 'POST' });
};

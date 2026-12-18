import {
  enforceRateLimit,
  errorResponse,
  getAllowedOptions,
  hashIpDaily,
  isValidIssueSlug,
  jsonResponse,
  POLL_ALLOWLIST,
  readJsonBody,
  type Env,
  type IssueSlug,
} from './_shared';

interface VotePayload {
  issue?: unknown;
  questionId?: unknown;
  option?: unknown;
}

function buildEmptyQuestions(issue: IssueSlug): Record<string, { total: number; options: Record<string, number> }> {
  const schema = POLL_ALLOWLIST[issue] as Record<string, readonly string[]>;
  const out: Record<string, { total: number; options: Record<string, number> }> = {};
  for (const [qId, opts] of Object.entries(schema)) {
    const optionMap: Record<string, number> = {};
    for (const opt of opts) optionMap[opt] = 0;
    out[qId] = { total: 0, options: optionMap };
  }
  return out;
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const issueParam = url.searchParams.get('issue');

  if (!isValidIssueSlug(issueParam)) {
    return errorResponse(400, 'INVALID_ISSUE', 'Unknown or missing issue slug.');
  }

  if (!env.DB) {
    return jsonResponse(
      { unavailable: true, issue: issueParam, questions: {} },
      200,
      { 'Cache-Control': 'no-store' }
    );
  }

  const questions = buildEmptyQuestions(issueParam);
  const { results } = await env.DB
    .prepare('SELECT question_id, option_key, count FROM poll_votes WHERE issue_slug = ?1')
    .bind(issueParam)
    .all<{ question_id: string; option_key: string; count: number }>();

  for (const row of results) {
    const q = questions[row.question_id];
    if (q && Object.prototype.hasOwnProperty.call(q.options, row.option_key)) {
      const count = Number(row.count) || 0;
      q.options[row.option_key] = count;
      q.total += count;
    }
  }

  return jsonResponse(
    { issue: issueParam, questions },
    200,
    { 'Cache-Control': 'public, max-age=5, s-maxage=15, stale-while-revalidate=60' }
  );
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.DB) {
    return jsonResponse({ unavailable: true }, 200, { 'Cache-Control': 'no-store' });
  }

  const parsed = await readJsonBody<VotePayload>(request, 2048);
  if (!parsed.ok) {
    return errorResponse(parsed.status, parsed.code, parsed.message);
  }

  const { issue, questionId, option } = parsed.data;
  if (!isValidIssueSlug(issue)) {
    return errorResponse(400, 'INVALID_ISSUE', 'Unknown issue slug.');
  }
  if (typeof questionId !== 'string') {
    return errorResponse(400, 'INVALID_QUESTION', 'Invalid questionId.');
  }

  const allowedOptions = getAllowedOptions(issue, questionId);
  if (!allowedOptions) {
    return errorResponse(400, 'INVALID_QUESTION', 'Unknown questionId for this issue.');
  }
  if (typeof option !== 'string' || !allowedOptions.includes(option)) {
    return errorResponse(400, 'INVALID_OPTION', 'Unknown option key for this question.');
  }

  const ipHash = await hashIpDaily(request, env.RATE_LIMIT_SALT);
  const limit = await enforceRateLimit(env.DB, ipHash, 'votes', 20, 3600);
  if (!limit.allowed) {
    return errorResponse(
      429,
      'RATE_LIMITED',
      'Too many vote requests. Please wait before submitting again.',
      { 'Retry-After': String(limit.retryAfter) }
    );
  }

  const nowIso = new Date().toISOString();
  await env.DB
    .prepare(
      `INSERT INTO poll_votes (issue_slug, question_id, option_key, count, updated_at)
       VALUES (?1, ?2, ?3, 1, ?4)
       ON CONFLICT(issue_slug, question_id, option_key)
       DO UPDATE SET count = poll_votes.count + 1, updated_at = excluded.updated_at`
    )
    .bind(issue, questionId, option, nowIso)
    .run();

  const options: Record<string, number> = {};
  for (const key of allowedOptions) options[key] = 0;

  const { results } = await env.DB
    .prepare(
      'SELECT option_key, count FROM poll_votes WHERE issue_slug = ?1 AND question_id = ?2'
    )
    .bind(issue, questionId)
    .all<{ option_key: string; count: number }>();

  let total = 0;
  for (const row of results) {
    if (Object.prototype.hasOwnProperty.call(options, row.option_key)) {
      const count = Number(row.count) || 0;
      options[row.option_key] = count;
      total += count;
    }
  }

  return jsonResponse(
    { issue, questionId, total, options },
    200,
    { 'Cache-Control': 'no-store' }
  );
};

export const onRequest: PagesFunction<Env> = async () => {
  return errorResponse(405, 'METHOD_NOT_ALLOWED', 'Method not allowed.', { Allow: 'GET, POST' });
};

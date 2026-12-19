import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

function createMockStorage(throwOnAccess = false) {
  const store = new Map();
  return {
    getItem(k) {
      if (throwOnAccess) throw new Error('Storage blocked');
      return store.has(k) ? store.get(k) : null;
    },
    setItem(k, v) {
      if (throwOnAccess) throw new Error('Storage blocked');
      store.set(k, String(v));
    },
    removeItem(k) {
      if (throwOnAccess) throw new Error('Storage blocked');
      store.delete(k);
    },
    _map: store,
  };
}

function loadCallState({ throwStorage = false } = {}) {
  const code = fs.readFileSync(path.join(rootDir, 'public/js/call-state.js'), 'utf8');
  const localStorage = createMockStorage(throwStorage);
  const sessionStorage = createMockStorage(throwStorage);
  const sandbox = {
    localStorage,
    sessionStorage,
    Date,
    Math,
    JSON,
    Number,
    Object,
    Array,
    crypto: globalThis.crypto,
  };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  vm.runInNewContext(code, sandbox);
  return { api: sandbox.TICCallState, localStorage, sessionStorage };
}

function testCallStateHelper() {
  const { api, localStorage, sessionStorage } = loadCallState();
  assert.ok(api, 'TICCallState must attach to globalThis');

  const id1 = api.createAttemptId();
  const id2 = api.createAttemptId();
  assert.ok(typeof id1 === 'string' && id1.length > 0);
  assert.notEqual(id1, id2, 'Attempt IDs must be unique across runs');

  // Confidence normalization: skipped stays null, never coerced to low
  assert.equal(api.normalizeConfidence(null), null);
  assert.equal(api.normalizeConfidence(undefined), null);
  assert.equal(api.normalizeConfidence(''), null);
  assert.equal(api.normalizeConfidence('med'), null);
  assert.equal(api.normalizeConfidence('low'), 'low');
  assert.equal(api.normalizeConfidence('moderate'), 'moderate');
  assert.equal(api.normalizeConfidence('high'), 'high');

  // Write + read associated strictly with attemptId
  assert.equal(api.writeCommitted('tic:call:v1:001:q1', id1, 'other', 'moderate', ['artifact', 'other']), true);
  assert.deepEqual(
    { ...api.readCommitted('tic:call:v1:001:q1', id1, ['artifact', 'other']) },
    { choice: 'other', confidence: 'moderate' }
  );
  // Fresh / unrelated attempt must NOT inherit earlier record
  assert.equal(api.readCommitted('tic:call:v1:001:q1', id2, ['artifact', 'other']), null);

  // Omitted confidence persists as null (never 'low')
  assert.equal(api.writeCommitted('tic:call:v1:002:pre-ct', id1, 'pelvis', null, ['pelvis', 'moved']), true);
  assert.deepEqual(
    { ...api.readCommitted('tic:call:v1:002:pre-ct', id1, ['pelvis', 'moved']) },
    { choice: 'pelvis', confidence: null }
  );

  // Rejects invalid choices / malformed JSON / wrong version / invalid confidence
  assert.equal(api.writeCommitted('tic:call:v1:001:q1', id1, 'invalid', 'low', ['artifact', 'other']), false);
  localStorage.setItem('tic:call:v1:001:q1', '{not valid json');
  assert.equal(api.readCommitted('tic:call:v1:001:q1', id1, ['artifact', 'other']), null);
  localStorage.setItem('tic:call:v1:001:q1', JSON.stringify({ v: 2, attemptId: id1, choice: 'other', confidence: null }));
  assert.equal(api.readCommitted('tic:call:v1:001:q1', id1, ['artifact', 'other']), null);
  localStorage.setItem('tic:call:v1:001:q1', JSON.stringify({ v: 1, attemptId: id1, choice: 'other', confidence: 'very-high' }));
  assert.equal(api.readCommitted('tic:call:v1:001:q1', id1, ['artifact', 'other']), null);

  // Clear removes only targeted key
  api.writeCommitted('tic:call:v1:001:q1', id1, 'artifact', 'low', ['artifact', 'other']);
  api.clearCommitted('tic:call:v1:001:q1');
  assert.equal(api.readCommitted('tic:call:v1:001:q1', id1, ['artifact', 'other']), null);
  assert.deepEqual(
    { ...api.readCommitted('tic:call:v1:002:pre-ct', id1, ['pelvis', 'moved']) },
    { choice: 'pelvis', confidence: null },
    'Clearing 001 must not affect 002 data'
  );

  // Session handoff consumes once and enforces expiry
  assert.equal(api.writeHandoff('tic:handoff:v1:001', { v: 1, attemptId: id1, ts: Date.now() }), true);
  const consumed = api.consumeHandoff('tic:handoff:v1:001', 30000);
  assert.equal(consumed.attemptId, id1);
  assert.equal(api.consumeHandoff('tic:handoff:v1:001', 30000), null, 'Handoff must be one-shot');
  sessionStorage.setItem('tic:handoff:v1:001', JSON.stringify({ v: 1, attemptId: id1, ts: Date.now() - 60000 }));
  assert.equal(api.consumeHandoff('tic:handoff:v1:001', 30000), null, 'Expired handoff must be ignored');

  // Blocked storage fails silently without throwing
  const blocked = loadCallState({ throwStorage: true }).api;
  assert.equal(blocked.writeCommitted('tic:call:v1:001:q1', id1, 'other', 'high', ['artifact', 'other']), false);
  assert.equal(blocked.readCommitted('tic:call:v1:001:q1', id1, ['artifact', 'other']), null);
  assert.doesNotThrow(() => blocked.clearCommitted('tic:call:v1:001:q1'));
  assert.equal(blocked.writeHandoff('tic:handoff:v1:001', { v: 1 }), false);
  assert.equal(blocked.consumeHandoff('tic:handoff:v1:001', 30000), null);

  // Vote summary validation (minimum 5, nonnegative ints, matching denominator, allowed options)
  assert.equal(api.validateVoteSummary({ total: 4, options: { A: 2, B: 2 } }, ['A', 'B'], 'A', 5), null, 'Total 4 must be omitted');
  assert.deepEqual(
    { ...api.validateVoteSummary({ total: 5, options: { A: 3, B: 2 } }, ['A', 'B'], 'A', 5) },
    { count: 3, total: 5 },
    'Total 5 with matching counts must pass'
  );
  assert.equal(api.validateVoteSummary({ total: 5, options: { A: 3, B: 1 } }, ['A', 'B'], 'A', 5), null, 'Mismatched denominator must fail');
  assert.equal(api.validateVoteSummary({ total: 5, options: { A: -1, B: 6 } }, ['A', 'B'], 'B', 5), null, 'Negative count must fail');
  assert.equal(api.validateVoteSummary({ total: 5, options: { A: 2.5, B: 2.5 } }, ['A', 'B'], 'A', 5), null, 'Non-integer count must fail');
  assert.equal(api.validateVoteSummary({ total: 5, options: { A: 2, B: 2, C: 1 } }, ['A', 'B'], 'A', 5), null, 'Unexpected option key must fail');
  assert.equal(api.validateVoteSummary({ total: 5, options: { A: 2, B: 3 } }, ['A', 'B'], 'C', 5), null, 'Invalid selected key must fail');
}

function testBuiltArtifacts() {
  const routes = [
    'dist/wide-awake/index.html',
    'dist/fr/wide-awake/index.html',
    'dist/bullet-with-no-exit/index.html',
    'dist/fr/la-balle-sans-sortie/index.html',
  ];

  // Verify API allowlist has no ledger_hyp
  const sharedTs = fs.readFileSync(path.join(rootDir, 'functions/api/_shared.ts'), 'utf8');
  assert.ok(!sharedTs.includes('ledger_hyp'), 'POLL_ALLOWLIST must not include ledger_hyp');
  assert.ok(sharedTs.includes("q1: ['A', 'B']"), 'wide-awake q1 must stay intact');
  assert.ok(sharedTs.includes("q2: ['A', 'B', 'C']"), 'wide-awake q2 must stay intact');
  assert.ok(sharedTs.includes("q4: ['A', 'B']"), 'bullet-with-no-exit q4 must stay intact');

  // Verify shared helper copied to dist
  assert.ok(fs.existsSync(path.join(distDir, 'js/call-state.js')), 'dist/js/call-state.js must exist');

  // Forbidden UI remnants across all 4 built routes
  const forbidden = [
    'diff-ledger',
    'calib-receipt',
    'ledger_hyp',
    'gate-lock',
    'gate2-lock',
    'gate1-consensus',
    'Calibration receipt',
    'Reçu de calibration',
    'Check answer',
    'Lock in',
    'that’s anchoring',
    'biais d’ancrage',
  ];

  for (const rel of routes) {
    const html = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    assert.ok(html.includes('<script src="/js/call-state.js"></script>'), `${rel} must load /js/call-state.js`);
    for (const token of forbidden) {
      assert.ok(!html.includes(token), `${rel} must not contain forbidden remnant "${token}"`);
    }
  }

  // Issue 001 EN & FR specific structural & copy assertions
  for (const [rel, isFr] of [
    ['dist/wide-awake/index.html', false],
    ['dist/fr/wide-awake/index.html', true],
  ]) {
    const html = fs.readFileSync(path.join(rootDir, rel), 'utf8');

    // Confidence row hidden initially in DOM
    assert.ok(html.includes('id="conf-row" role="group" aria-labelledby="conf-lbl" hidden'), `${rel} #conf-row must be hidden initially`);

    // Reflection placed AFTER .clue-strip and BEFORE #chest-explorer inside #the-reveal
    const clueIdx = html.indexOf('<div class="clue-strip">');
    const reflIdx = html.indexOf('<div class="call-reflection" id="call-reflection" hidden></div>');
    const chestIdx = html.indexOf('<figure class="diagram-card" id="chest-explorer">');
    assert.ok(clueIdx > 0 && reflIdx > clueIdx && chestIdx > reflIdx, `${rel} #call-reflection must sit after .clue-strip and before #chest-explorer`);

    // Spoiler-free react2 strings in both locales (no "two hearts" or "deux cœurs")
    for (const key of ['react2Stops', 'react2Fades', 'react2Equal']) {
      const matches = [...html.matchAll(new RegExp(`${key}:\\s*'([^']+)'`, 'g'))];
      assert.equal(matches.length, 2, `${rel} must define EN and FR ${key}`);
      for (const m of matches) {
        assert.ok(!/two hearts|deux cœurs|Locked|Verrouillé|Correct|Exact/i.test(m[1]), `${rel} ${key} leaked spoiler or grading: ${m[1]}`);
      }
    }

    // Required exact copy
    const expected = isFr
      ? [
          'Degré de certitude (facultatif)',
          'Voir l’ECG à 12 dérivations ↓',
          'Partager la question',
          'Le premier patient frissonnait. Cet homme avait perdu connaissance avant même la pose des électrodes. Comment expliquer ce malaise initial',
          'Il avait déjà perdu connaissance chez lui. L’ECG réalisé à l’hôpital permettait de comparer plusieurs dérivations au même instant.',
        ]
      : [
          'Confidence (optional)',
          'See the 12-lead ECG ↓',
          'Share this question',
          'The first patient was shivering. This man had lost consciousness before anyone attached an electrode. What could explain that earlier collapse?',
          'He had already collapsed at home. The hospital ECG gave you a way to compare what different leads recorded at the same moment.',
        ];
    for (const s of expected) {
      assert.ok(html.includes(s), `${rel} missing required copy: ${s}`);
    }
  }

  // Issue 002 EN & FR specific structural & copy assertions
  for (const [rel, isFr] of [
    ['dist/bullet-with-no-exit/index.html', false],
    ['dist/fr/la-balle-sans-sortie/index.html', true],
  ]) {
    const html = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    assert.ok(html.includes('data-act="predict-location"'), `${rel} must use distinct predict-location action`);
    assert.ok(html.includes('data-act="predict-conf"'), `${rel} must use distinct predict-conf action`);
    assert.ok(html.includes("const CALL_KEY = 'tic:call:v1:002:pre-ct';"), `${rel} must use versioned 002 localStorage key`);
    assert.ok(html.includes('aria-labelledby="scene-heading"'), `${rel} prediction group must be labelled by scene heading`);

    const expected = isFr
      ? [
          'Toujours dans le bassin',
          'Elle a encore changé de place',
          'Degré de certitude (facultatif)',
          'Partager la question',
          'À trois semaines, l’image situait la balle dans le bassin. Qu’est-ce qui indiquait qu’elle y était restée',
          'On savait déjà que la balle pouvait se déplacer. Les symptômes seuls ne permettaient pas de la localiser.',
        ]
      : [
          'Still in the pelvis',
          'It’s moved again',
          'Confidence (optional)',
          'Share this question',
          'At three weeks, the scan put the bullet in the pelvis. What evidence did we have that it had stayed there?',
          'The earlier images showed that the bullet could move. His symptoms alone couldn’t tell us where it had gone.',
        ];
    for (const s of expected) {
      assert.ok(html.includes(s), `${rel} missing required copy: ${s}`);
    }
  }
}

testCallStateHelper();
testBuiltArtifacts();
console.log('CALL FLOW REGRESSION TESTS PASSED: TICCallState unit tests + all 4 built EN/FR routes + API allowlist verified.');

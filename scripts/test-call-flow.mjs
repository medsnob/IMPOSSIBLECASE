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

    // WA-05 guard: no unsupported 5-15 Hz numeric sub-band anywhere in Issue 001 educational content
    assert.ok(
      !/5\s*(?:[–-]|to|à)\s*15\s*Hz/i.test(html),
      `${rel} must not contain unreferenced 5–15 Hz frequency range (WA-05)`
    );

    // Medical accuracy & terminology guards for Issue 001 (v1.2.0)
    const forbidden001 = [
      'ALARM CH',
      'VOIE ALARME',
      'Why the monitor was fooled',
      'Pourquoi le moniteur s’est trompé',
      'Twenty days after discharge',
      'Vingt jours après sa sortie',
      'that night',
      'cette nuit-là',
      'in proportion to proximity',
      'selon la distance',
      'foyer droit vs gauche',
      'cross-talk',
      'vous@chu.fr',
    ];
    for (const bad of forbidden001) {
      assert.ok(!html.includes(bad), `${rel} must not contain stale Issue 001 wording "${bad}"`);
    }

    // Precordial V4, V5, V6 horizontal alignment at y=264 (5th left ICS)
    assert.ok(html.includes('cx="432" cy="264"'), `${rel} V4 must align at cy=264`);
    assert.ok(html.includes('cx="484" cy="264"'), `${rel} V5 must align at cy=264`);
    assert.ok(html.includes('cx="538" cy="264"'), `${rel} V6 must align horizontally with V4–V5 at cy=264`);
    assert.ok(html.includes('roTraceTwelveDonor36'), `${rel} must explicitly handle Donor + V3–V6 state`);

    // Required exact copy
    const expected = isFr
      ? [
          'Degré de certitude (facultatif)',
          'Voir l’ECG à 12 dérivations ↓',
          'Partager la question',
          'Ne retardez jamais la réanimation ni un choc indiqué pour obtenir un ECG à 12 dérivations.',
          'Pourquoi un tracé peut tromper',
          'ECG à domicile · une dérivation',
          'Vingt jours plus tard, toujours hospitalisé',
          'Circulation dans ce cas',
          'À l’admission, le greffon était en TV polymorphe à 220/min et le cœur natif en rythme sinusal.',
          '/fr/la-balle-sans-sortie/',
        ]
      : [
          'Confidence (optional)',
          'See the 12-lead ECG ↓',
          'Share this question',
          'Never delay resuscitation or an indicated shock to obtain a 12-lead ECG.',
          'Why one trace can mislead',
          'Home ECG · single lead',
          'Twenty days later, still in hospital',
          'Circulation in this case',
          'At admission, the graft was in polymorphic VT at 220/min and the native heart was in sinus rhythm.',
          '/bullet-with-no-exit/',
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
    assert.ok(html.includes('[0, 2, 3, 4].map'), `${rel} Evidence-only SVG aria-label must include Tuesday pelvic film [0, 2, 3, 4]`);

    const forbidden002 = [
      'chest X-ray is empty',
      'radio du thorax est vide',
      'au CHU',
      'Artère lobaire inférieure gauche',
      'he goes home',
      'il rentre chez lui',
      '0,36 pouce',
      'One large vein connects',
      'Une grosse veine relie',
      'Documented mechanism',
      'Mécanisme documenté',
    ];
    for (const bad of forbidden002) {
      assert.ok(!html.includes(bad), `${rel} must not contain stale Issue 002 wording "${bad}"`);
    }

    const expected = isFr
      ? [
          'Toujours dans le bassin',
          'Elle a encore changé de place',
          'Degré de certitude (facultatif)',
          'Partager la question',
          'À trois semaines, l’image situait la balle dans le bassin. Qu’est-ce qui indiquait qu’elle y était restée',
          'On savait déjà que la balle pouvait se déplacer. Les symptômes seuls ne permettaient pas de la localiser.',
          'La radio du thorax montre un hémothorax droit. Aucune trace de la balle. Le drain évacue 400 mL de sang.',
          'à l’hôpital d’enseignement',
          'Aucun signe d’occlusion vasculaire.',
          'la revue de 2024 portait sur les cas aigus et excluait les migrations après la sortie',
          'branche artérielle pulmonaire du lobe inférieur gauche',
          'embolie pulmonaire par projectile',
          'calibre .36',
          'quitte l’hôpital',
          'CC BY-NC 4.0',
          '25 juin 2025',
        ]
      : [
          'Still in the pelvis',
          'It’s moved again',
          'Confidence (optional)',
          'Share this question',
          'At three weeks, the scan put the bullet in the pelvis. What evidence did we have that it had stayed there?',
          'The earlier images showed that the bullet could move. His symptoms alone couldn’t tell us where it had gone.',
          'The chest X-ray shows a right hemothorax. No bullet. A chest tube drains 400 mL of blood. Where would you look next?',
          'No evidence of vascular occlusion.',
          'the 2024 review covered acute cases and excluded migration after discharge',
          'pulmonary artery branch supplying the left lower lobe',
          'pulmonary artery bullet embolism',
          '.36-caliber',
          'leaves hospital',
          'CC BY-NC 4.0',
          'June 25, 2025',
        ];
    for (const s of expected) {
      assert.ok(html.includes(s), `${rel} missing required copy: ${s}`);
    }
  }

  // Homepage & Errata regression assertions
  const homeEn = fs.readFileSync(path.join(rootDir, 'dist/index.html'), 'utf8');
  const homeFr = fs.readFileSync(path.join(rootDir, 'dist/fr/index.html'), 'utf8');
  assert.ok(!homeEn.includes('chest X-ray is empty'), 'dist/index.html must not say chest X-ray is empty');
  assert.ok(homeEn.includes('The chest X-ray shows a right hemothorax. No bullet.'), 'dist/index.html missing updated Issue 002 dek');
  assert.ok(!homeFr.includes('radio du thorax est vide'), 'dist/fr/index.html must not say radio du thorax est vide');
  assert.ok(homeFr.includes('La radio du thorax montre un hémothorax droit. Aucune trace de la balle.'), 'dist/fr/index.html missing updated Issue 002 dek');
  assert.ok(!homeFr.includes('vous@chu.fr'), 'dist/fr/index.html must not use vous@chu.fr');

  const errataEn = fs.readFileSync(path.join(rootDir, 'dist/errata/index.html'), 'utf8');
  const errataFr = fs.readFileSync(path.join(rootDir, 'dist/fr/errata/index.html'), 'utf8');
  for (const [label, html, tokens] of [
    ['dist/errata/index.html', errataEn, ['v1.2.0', 'v1.1.1', 'v1.1.0', 'v1.0.0', 'CC BY 4.0', 'CC BY-NC 4.0', 'Last updated June 25, 2025', 'Adult Basic Life Support', 'Adult Advanced Life Support']],
    ['dist/fr/errata/index.html', errataFr, ['v1.2.0', 'v1.1.1', 'v1.1.0', 'v1.0.0', 'CC BY 4.0', 'CC BY-NC 4.0', 'Mise à jour le 25 juin 2025', 'Adult Basic Life Support', 'Adult Advanced Life Support']],
  ]) {
    for (const t of tokens) {
      assert.ok(html.includes(t), `${label} missing expected provenance token: ${t}`);
    }
  }
  assert.ok(!errataFr.includes('vous@chu.fr'), 'dist/fr/errata/index.html must not use vous@chu.fr');
}

testCallStateHelper();
testBuiltArtifacts();
console.log('CALL FLOW REGRESSION TESTS PASSED: TICCallState unit tests + all 4 built EN/FR routes + API allowlist verified.');

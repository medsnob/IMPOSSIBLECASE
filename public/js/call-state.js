(function (root) {
  'use strict';

  var VALID_CONF = ['low', 'moderate', 'high'];

  function createAttemptId() {
    try {
      if (root.crypto && typeof root.crypto.randomUUID === 'function') {
        return root.crypto.randomUUID();
      }
    } catch (_) {}
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  function isNonEmptyString(value) {
    return typeof value === 'string' && value.length > 0 && value.length <= 128;
  }

  function normalizeConfidence(value) {
    if (value === null || value === undefined) return null;
    return VALID_CONF.indexOf(value) !== -1 ? value : null;
  }

  function validateCallRecord(record, validChoices) {
    if (!record || typeof record !== 'object' || Array.isArray(record)) return null;
    if (record.v !== 1) return null;
    if (!isNonEmptyString(record.attemptId)) return null;
    if (typeof record.choice !== 'string' || validChoices.indexOf(record.choice) === -1) return null;
    var conf = record.confidence === undefined ? null : record.confidence;
    if (conf !== null && VALID_CONF.indexOf(conf) === -1) return null;
    return {
      v: 1,
      attemptId: record.attemptId,
      choice: record.choice,
      confidence: conf,
    };
  }

  function readCommitted(storageKey, expectedAttemptId, validChoices) {
    if (!isNonEmptyString(expectedAttemptId)) return null;
    try {
      var raw = root.localStorage.getItem(storageKey);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      var valid = validateCallRecord(parsed, validChoices);
      if (!valid || valid.attemptId !== expectedAttemptId) return null;
      return { choice: valid.choice, confidence: valid.confidence };
    } catch (_) {
      return null;
    }
  }

  function writeCommitted(storageKey, attemptId, choice, confidence, validChoices) {
    var record = validateCallRecord(
      { v: 1, attemptId: attemptId, choice: choice, confidence: confidence === undefined ? null : confidence },
      validChoices
    );
    if (!record) return false;
    try {
      root.localStorage.setItem(storageKey, JSON.stringify(record));
      return true;
    } catch (_) {
      return false;
    }
  }

  function clearCommitted(storageKey) {
    try {
      root.localStorage.removeItem(storageKey);
    } catch (_) {}
  }

  function writeHandoff(sessionKey, payload) {
    try {
      root.sessionStorage.setItem(sessionKey, JSON.stringify(payload));
      return true;
    } catch (_) {
      return false;
    }
  }

  function consumeHandoff(sessionKey, maxAgeMs) {
    try {
      var raw = root.sessionStorage.getItem(sessionKey);
      if (!raw) return null;
      root.sessionStorage.removeItem(sessionKey);
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
      if (typeof maxAgeMs === 'number' && typeof parsed.ts === 'number') {
        if (Date.now() - parsed.ts > maxAgeMs) return null;
      }
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function isNonNegativeInt(n) {
    return typeof n === 'number' && Number.isInteger(n) && n >= 0 && Number.isSafeInteger(n);
  }

  function validateVoteSummary(qData, allowedKeys, selectedKey, minTotal) {
    var threshold = typeof minTotal === 'number' ? minTotal : 5;
    if (!qData || typeof qData !== 'object' || Array.isArray(qData)) return null;
    if (!isNonNegativeInt(qData.total) || qData.total < threshold) return null;
    if (!qData.options || typeof qData.options !== 'object' || Array.isArray(qData.options)) return null;
    if (allowedKeys.indexOf(selectedKey) === -1) return null;

    var keys = Object.keys(qData.options);
    var sum = 0;
    for (var i = 0; i < keys.length; i += 1) {
      var k = keys[i];
      if (allowedKeys.indexOf(k) === -1) return null;
      var val = qData.options[k];
      if (!isNonNegativeInt(val)) return null;
      sum += val;
    }
    if (sum !== qData.total) return null;

    var selectedCount = Object.prototype.hasOwnProperty.call(qData.options, selectedKey)
      ? qData.options[selectedKey]
      : null;
    if (!isNonNegativeInt(selectedCount) || selectedCount > qData.total) return null;

    return { count: selectedCount, total: qData.total };
  }

  var api = {
    VALID_CONF: VALID_CONF,
    createAttemptId: createAttemptId,
    normalizeConfidence: normalizeConfidence,
    validateCallRecord: validateCallRecord,
    readCommitted: readCommitted,
    writeCommitted: writeCommitted,
    clearCommitted: clearCommitted,
    writeHandoff: writeHandoff,
    consumeHandoff: consumeHandoff,
    validateVoteSummary: validateVoteSummary,
  };

  root.TICCallState = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);

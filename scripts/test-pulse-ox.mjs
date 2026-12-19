import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  model,
  invertRatio,
  cases,
  domain,
  gains,
  ppg,
  plotX,
  plotY,
} from '../src/lib/pulseOxModel.ts';

function near(a, b, e = 1e-9) {
  assert.ok(Math.abs(a - b) < e, `${a} vs ${b}`);
}

test('no MetHb · identity, 501 inputs', () => {
  for (let i = 500; i <= 1000; i++) {
    near(model(0, i / 10).spo2, i / 10);
  }
  near(model(0, 100).R, 0.43);
  near(invertRatio(1), 85);
  near(model(0, 50).R, 2.61212121212);
});

test('all 3,621 control states · normalization, direction, ratio, signed deltas and plot bounds', () => {
  for (let s = 50; s <= 100; s++) {
    let prev = model(0, s);
    for (let m = 0; m <= 70; m++) {
      const v = model(m, s);
      near(v.fO2Hb + v.fHHb + v.fMetHb, 1);
      near(v.fO2Hb * 100, (s * (100 - m)) / 100);
      near(v.vsFunctional, v.spo2 - s);
      near(v.vsFractional, v.spo2 - v.fO2Hb * 100);
      for (const f of Object.values(v)) {
        assert.ok(Number.isFinite(f));
      }
      assert.ok(v.R >= domain[0] && v.R <= domain[1]);
      assert.ok(
        plotX(v.R) >= 38 &&
          plotX(v.R) <= 286 &&
          plotY(v.spo2) > 11.9999 &&
          plotY(v.spo2) < 133.001
      );
      const [red, ir] = gains(v);
      near(red / ir, v.R);
      near(Math.max(red, ir), 1);
      if (s === 85) {
        near(v.R, 1);
        near(v.spo2, 85);
      } else if (m > 0) {
        assert.ok((v.spo2 - prev.spo2) * (85 - s) > 0);
        assert.ok((v.spo2 - 85) * (s - 85) > 0);
        assert.ok(Math.abs(v.R - 1) < Math.abs(prev.R - 1));
      }
      prev = v;
    }
  }
});

test('presets, inverse problem and endpoints', () => {
  const expected = [
    [0.5275102167, 97.31718896, 97.02, -0.68281104, 0.29718896],
    [0.8638674884, 88.43745733, 62, -11.56254267, 26.43745733],
    [1.1567656766, 81.14680765, 30, 21.14680765, 51.14680765],
  ];
  cases.forEach(([m, s], i) => {
    const v = model(m, s);
    const [r, p, o, vsS, vsO] = expected[i];
    near(v.R, r, 1e-7);
    near(v.spo2, p, 1e-7);
    near(v.fO2Hb * 100, o);
    near(v.vsFunctional, vsS, 1e-7);
    near(v.vsFractional, vsO, 1e-7);
  });
  near(model(0, 85).fO2Hb / 2, model(50, 85).fO2Hb);
  near(model(50, 100).spo2, 87.31191541, 1e-7);
  near(model(70, 100).spo2, 86.08651335, 1e-7);
  near(model(70, 60).spo2, 83.18914442, 1e-7);
});

test('fail closed on invalid inputs', () => {
  for (const [m, s] of [
    [-1, 96],
    [71, 74],
    [2, 49],
    [4, 101],
    [2, NaN],
    [Infinity, 54],
    [null, 51],
    [31, '92'],
  ]) {
    assert.throws(() => model(m, s), RangeError);
  }
  for (const r of [0, -1, Infinity, NaN]) {
    assert.throws(() => invertRatio(r), RangeError);
  }
});

test('pulse · periodic, bounded, rising edge and notch', () => {
  for (let i = -2000; i < 2000; i++) {
    const t = i / 1000;
    near(ppg(t), ppg(t + 1));
    assert.ok(ppg(t) >= -1e-9 && ppg(t) <= 1 + 1e-9);
  }
  near(ppg(0), 0);
  near(ppg(0.185), 1);
  assert.ok(ppg(0.46) < ppg(0.4) && ppg(0.46) < ppg(0.533));
});

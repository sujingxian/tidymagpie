import test from 'node:test';
import assert from 'node:assert/strict';
import { BANNERS, callsFor, cdf, consolidatedRate, expectedCalls, lucasprouts, meanCycle, worstCase } from '../src/lib/gacha.ts';

test('a flat 7% with a 10th-call guarantee gives the official consolidated rates', () => {
  // Official Final Beta notice: 13.5654% for a set piece; furniture Miracle 2.7131%, Stellar 10.8523%.
  assert.equal((consolidatedRate() * 100).toFixed(4), '13.5654');
  assert.equal((consolidatedRate() * 0.2 * 100).toFixed(4), '2.7131');
  assert.equal((consolidatedRate() * 0.8 * 100).toFixed(4), '10.8523');
});

test('the guarantee is a hard ceiling for any set piece', () => {
  const t = cdf(1, 1, 30);
  assert.ok(t[9] < 1);
  assert.equal(t[10], 1);
  assert.equal(callsFor(t, 1), 10);
  assert.equal(worstCase(3), 30);
  assert.equal(callsFor(cdf(3, 1, 40), 1), 30);
  assert.equal(worstCase(1, 0.2), null);
});

test('chance of a piece on the first call is the base rate', () => {
  assert.ok(Math.abs(cdf(1, 1, 1)[1] - 0.07) < 1e-12);
  assert.ok(Math.abs(cdf(1, 0.2, 1)[1] - 0.014) < 1e-12);
});

test('the distribution agrees with the average', () => {
  for (const [k, share] of [[1, 1], [4, 1], [1, 0.2], [2, 0.2]] as const) {
    const t = cdf(k, share, 3000);
    let mean = 0;
    for (let n = 1; n < t.length; n++) mean += n * (t[n] - t[n - 1]);
    assert.ok(Math.abs(mean - expectedCalls(k, share)) < 1e-6, `k=${k} share=${share}: ${mean} vs ${expectedCalls(k, share)}`);
  }
  assert.ok(Math.abs(meanCycle() - 7.3717) < 1e-4);
});

test('cost counts only calls beyond the whistles you hold', () => {
  assert.equal(lucasprouts(10, 20), 0);
  assert.equal(lucasprouts(30, 20), 800);
  assert.equal(BANNERS.length, 3);
});

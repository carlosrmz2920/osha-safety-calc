import test from 'node:test';
import assert from 'node:assert/strict';
import { trir, dartRate, ladderSetup, allowableHours, noiseDose, twaFromDose } from '../src/index.js';

test('trir normalises to 200,000 hours', () => {
  assert.equal(trir(2, 200000), 2);
  assert.equal(trir(5, 100000), 10);
  assert.equal(trir(3, 75000), 8);
});

test('dart is trir with the narrower count', () => {
  assert.equal(dartRate(1, 200000), 1);
  assert.equal(dartRate(2, 100000), 4);
});

test('ladder 4-to-1 base and extension', () => {
  const r = ladderSetup(20);
  assert.equal(r.baseFeet, 5);
  assert.equal(r.minLengthFeet, 23);
  // 4:1 lean is about 76 degrees from horizontal, 14 from vertical.
  assert.ok(Math.abs(r.angleFromHorizontal - 75.96) < 0.01);
});

test('allowable time halves every 5 dBA', () => {
  assert.equal(allowableHours(90), 8);
  assert.equal(allowableHours(95), 4);
  assert.equal(allowableHours(85), 16);
});

test('dose and twa invert each other at the limit', () => {
  assert.equal(noiseDose([{ dba: 90, hours: 8 }]), 100);
  assert.equal(twaFromDose(100), 90);
  // Half the allowable dose is 85 dBA, the hearing-conservation action level.
  assert.ok(Math.abs(twaFromDose(50) - 85) < 0.01);
});

test('dose sums across periods', () => {
  // 4h at 90 is 50 percent, 4h at 95 is another 100 percent.
  assert.equal(noiseDose([{ dba: 90, hours: 4 }, { dba: 95, hours: 4 }]), 150);
});

test('bad input throws instead of returning NaN', () => {
  assert.throws(() => trir(1, 0), TypeError);
  assert.throws(() => trir(undefined, 100), TypeError);
  assert.throws(() => trir(-1, 100), TypeError);
  assert.throws(() => trir(1, Infinity), TypeError);
  assert.throws(() => ladderSetup(0), TypeError);
  assert.throws(() => noiseDose([]), TypeError);
  assert.throws(() => twaFromDose(0), TypeError);
});

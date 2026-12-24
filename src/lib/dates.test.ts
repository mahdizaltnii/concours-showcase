import assert from 'node:assert/strict';
import { test } from 'node:test';
import { daysBetween, stateOf, todayInTunis } from './dates.ts';

test('today follows Tunisian time, not UTC', () => {
  assert.equal(todayInTunis(new Date('2026-12-24T22:59:00Z')), '2026-12-24');
  assert.equal(todayInTunis(new Date('2026-12-24T23:01:00Z')), '2026-12-25');
});

test('counts days across a year change', () => {
  assert.equal(daysBetween('2026-12-24', '2027-01-08'), 15);
  assert.equal(daysBetween('2026-12-24', '2026-12-24'), 0);
});

test('a concours stays open through its closing day', () => {
  const c = { opens: '2026-12-25', closes: '2027-01-08' };
  assert.equal(stateOf(c, '2026-12-24'), 'upcoming');
  assert.equal(stateOf(c, '2026-12-25'), 'open');
  assert.equal(stateOf(c, '2027-01-08'), 'open');
  assert.equal(stateOf(c, '2027-01-09'), 'closed');
  assert.equal(stateOf({ closes: '2027-01-08' }, '2026-01-01'), 'open');
});

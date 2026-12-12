const test = require('node:test');
const assert = require('node:assert/strict');
const getTripDay = require('../src/tripDay');

test('trip day is one-based and bounded by booked nights', () => {
  assert.equal(getTripDay('2026-12-12', 3, '2026-12-11'), null);
  assert.equal(getTripDay('2026-12-12', 3, '2026-12-12'), 1);
  assert.equal(getTripDay('2026-12-12', 3, '2026-12-14'), 3);
  assert.equal(getTripDay('2026-12-12', 3, '2026-12-15'), null);
});

test('trip day handles month boundaries and rejects invalid dates', () => {
  assert.equal(getTripDay('2026-12-31', 2, '2027-01-01'), 2);
  assert.equal(getTripDay('2026-02-30', 2, '2026-03-01'), null);
  assert.equal(getTripDay('2026-12-12', 0, '2026-12-12'), null);
});

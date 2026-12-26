import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateStreakFromDates } from './streak';

const today = new Date('2026-12-26T12:00:00.000Z');

test('counts consecutive days through today', () => {
  assert.equal(
    calculateStreakFromDates(
      ['2026-12-26', '2026-12-25', '2026-12-24'],
      today
    ),
    3
  );
});

test('keeps yesterday active until today ends', () => {
  assert.equal(calculateStreakFromDates(['2026-12-25'], today), 1);
});

test('resets after a missed day and starts a new streak on the next check-in', () => {
  assert.equal(
    calculateStreakFromDates(['2026-12-26', '2026-12-24', '2026-12-23'], today),
    1
  );
  assert.equal(calculateStreakFromDates(['2026-12-24'], today), 0);
});

test('ignores duplicate dates and returns zero for no check-ins', () => {
  assert.equal(
    calculateStreakFromDates(['2026-12-26', '2026-12-26', '2026-12-25'], today),
    2
  );
  assert.equal(calculateStreakFromDates([], today), 0);
});

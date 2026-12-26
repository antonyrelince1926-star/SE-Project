const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

function toDayNumber(value: string): number | null {
  const date = value.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;

  const timestamp = Date.parse(`${date}T00:00:00.000Z`);
  if (!Number.isFinite(timestamp)) return null;
  return Math.floor(timestamp / MILLISECONDS_PER_DAY);
}

export function calculateStreakFromDates(
  dates: readonly string[],
  now: Date = new Date()
): number {
  const today = Math.floor(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) /
      MILLISECONDS_PER_DAY
  );
  const activeDays = Array.from(
    new Set(dates.map(toDayNumber).filter((day): day is number => day !== null))
  ).sort((a, b) => b - a);

  if (
    activeDays.length === 0 ||
    activeDays[0] < today - 1 ||
    activeDays[0] > today
  ) {
    return 0;
  }

  let streak = 1;
  for (let index = 1; index < activeDays.length; index++) {
    if (activeDays[index - 1] - activeDays[index] !== 1) break;
    streak++;
  }
  return streak;
}

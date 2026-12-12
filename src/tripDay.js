const DAY_MS = 24 * 60 * 60 * 1000;

function dateTimestamp(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const timestamp = Date.parse(`${value}T00:00:00.000Z`);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value
    ? timestamp
    : null;
}

function getTripDay(travelDate, nights, currentDate) {
  const start = dateTimestamp(travelDate);
  const current = dateTimestamp(currentDate);
  const days = Math.min(Number(nights), 7);
  if (start === null || current === null || !Number.isInteger(days) || days < 1) return null;
  const day = Math.floor((current - start) / DAY_MS) + 1;
  return day >= 1 && day <= days ? day : null;
}

module.exports = getTripDay;

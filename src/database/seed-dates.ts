import { monthOf } from '../common/dates.js';

// The last date of the files. The demo data moves from it to today, so it never gets old
const LAST_DATE = '2026-12-03';
const LAST_YEAR = Number(LAST_DATE.slice(0, 4));
// These holidays have another date every year
const MOVABLE = ['Великдень', 'Трійця'];

const DAY = 24 * 60 * 60 * 1000;
const pad = (value: number) => String(value).padStart(2, '0');
const monthNumber = (date: string) =>
  Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7)) - 1;

export function seedDates(today: string) {
  const months = monthNumber(today) - monthNumber(LAST_DATE);
  // whole weeks keep the weekdays: marks stay on the days of the schedule
  const weeks = Math.floor(
    (Date.parse(today) - Date.parse(LAST_DATE)) / (7 * DAY),
  );

  // YYYY-MM -> YYYY-MM
  const month = (value: string) => {
    const index = monthNumber(value) + months;
    return `${Math.floor(index / 12)}-${pad((index % 12) + 1)}`;
  };

  return {
    month,
    // YYYY-MM-DD, the same day of another month
    monthly(date: string) {
      const to = month(monthOf(date));
      const [year, number] = to.split('-').map(Number);
      const last = new Date(Date.UTC(year, number, 0)).getUTCDate();
      return `${to}-${pad(Math.min(Number(date.slice(8)), last))}`;
    },
    // YYYY-MM-DD, the same weekday
    weekly: (date: string) =>
      new Date(Date.parse(date) + weeks * 7 * DAY).toISOString().slice(0, 10),
    // Holidays don't move: the ones with a fixed date repeat up to the next year
    holidays<T extends { date: string; name: string }>(rows: T[]): T[] {
      const result = new Map(rows.map((row) => [row.date, row]));
      const fixed = rows.filter(
        ({ date, name }) =>
          date.startsWith(`${LAST_YEAR}-`) && !MOVABLE.includes(name),
      );
      const nextYear = Number(today.slice(0, 4)) + 1;
      for (let year = LAST_YEAR + 1; year <= nextYear; year++) {
        for (const row of fixed) {
          const date = `${year}${row.date.slice(4)}`;
          result.set(date, { ...row, date });
        }
      }
      return [...result.values()];
    },
  };
}

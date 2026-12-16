import type { AbsenceType } from './staff-absences.model.js';

export type SalaryCellState = 'none' | 'fixed' | 'current' | 'future';

export interface SalaryCell {
  year: number;
  month: number;
  expected: number;
  actual: number;
  working_days: number;
  unpaid_days: number;
  sick_days: number;
  vacation_days: number;
  state: SalaryCellState;
}

export interface SalaryInput {
  year: number;
  // YYYY-MM-DD or null
  startDate: string | null;
  history: { from: string; amount: number }[];
  absences: { date: string; type: AbsenceType }[];
  holidays: string[];
  // YYYY-MM-DD
  today: string;
}

const pad = (value: number) => String(value).padStart(2, '0');
const monthKey = (year: number, month: number) => `${year}-${pad(month)}`;
const isLeap = (year: number) =>
  (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

// The amount of the last record that started not later than the month
export function salaryFor(
  history: SalaryInput['history'],
  month: string,
): number {
  let amount = 0;
  for (const item of [...history].sort((a, b) =>
    a.from.localeCompare(b.from),
  )) {
    if (item.from <= month) {
      amount = item.amount;
    }
  }
  return amount;
}

// Monday to Friday without holidays
export function workingDays(year: number, month: number, holidays: string[]) {
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  let count = 0;
  for (let day = 1; day <= days; day++) {
    const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
    const date = `${monthKey(year, month)}-${pad(day)}`;
    if (weekday !== 0 && weekday !== 6 && !holidays.includes(date)) {
      count++;
    }
  }
  return count;
}

// The last anniversary of the start not later than today; the start itself in the first year
export function workYearStart(startDate: string | null, today: string) {
  if (!startDate) {
    return null;
  }
  const startYear = Number(startDate.slice(0, 4));
  const anniversary = (year: number) => {
    const day = startDate.slice(5);
    // a start on 29 February has its anniversary on the 28th in other years
    return `${year}-${day === '02-29' && !isLeap(year) ? '02-28' : day}`;
  };
  let year = Number(today.slice(0, 4));
  if (anniversary(year) > today) {
    year--;
  }
  return year <= startYear ? startDate : anniversary(year);
}

export function needsLeaveRenewal(
  startDate: string | null,
  renewedAt: string | null,
  today: string,
) {
  const start = workYearStart(startDate, today);
  if (start === null || start === startDate) {
    return false;
  }
  return !renewedAt || renewedAt < start;
}

// The same rules as the front end uses for its cells
export function buildSalaryCells(input: SalaryInput): SalaryCell[] {
  const { year, startDate, history, today } = input;
  const startKey = startDate ? startDate.slice(0, 7) : '';
  const currentKey = today.slice(0, 7);
  const cells: SalaryCell[] = [];

  for (let month = 1; month <= 12; month++) {
    const key = monthKey(year, month);
    const absences = input.absences.filter((item) => item.date.startsWith(key));
    const count = (type: AbsenceType) =>
      absences.filter((item) => item.type === type).length;
    const expected = salaryFor(history, key);
    const working = workingDays(year, month, input.holidays);
    const unpaid = count('unpaid');
    // sick days and vacation are paid
    const deduction =
      working > 0 ? Math.round((expected / working) * unpaid) : 0;

    let state: SalaryCellState = 'future';
    if (key < startKey) {
      state = 'none';
    } else if (key < currentKey) {
      state = 'fixed';
    } else if (key === currentKey) {
      state = 'current';
    }
    cells.push({
      year,
      month,
      expected: state === 'none' ? 0 : expected,
      actual: state === 'none' ? 0 : Math.max(expected - deduction, 0),
      working_days: working,
      unpaid_days: unpaid,
      sick_days: count('sick'),
      vacation_days: count('vacation'),
      state,
    });
  }
  return cells;
}

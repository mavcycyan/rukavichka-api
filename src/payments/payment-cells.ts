export type CellState = 'none' | 'future' | 'red' | 'yellow' | 'green';

export interface PaymentCell {
  id: number | null;
  student_id: number;
  year: number;
  month: number;
  paid: number;
  required: number;
  state: CellState;
}

interface PaymentRecord {
  id: number;
  month: number;
  paid: number;
  required: number;
}

export interface CellsInput {
  studentId: number;
  year: number;
  fee: number;
  // YYYY-MM-DD or null
  startDate: string | null;
  inactive: boolean;
  payments: PaymentRecord[];
  // monthIndex of the current month
  current: number;
}

// Months compared as one number, so 12/2025 < 01/2026
export const monthIndex = (year: number, month: number) => year * 12 + month;

export const dateMonthIndex = (date: string) =>
  monthIndex(Number(date.slice(0, 4)), Number(date.slice(5, 7)));

// The same rules as the front end uses for its cells
export function buildCells(input: CellsInput) {
  const { studentId, year, fee, startDate, inactive, current } = input;
  const start = startDate ? dateMonthIndex(startDate) : 0;
  const cells: PaymentCell[] = [];
  let debt = 0;

  for (let month = 1; month <= 12; month++) {
    const payment = input.payments.find((item) => item.month === month);
    const index = monthIndex(year, month);
    const paid = payment?.paid ?? 0;
    const required = payment?.required ?? fee;

    let state: CellState;
    if (!payment && (index < start || inactive)) {
      state = 'none';
    } else if (index > current) {
      state = 'future';
    } else if (paid <= 0 && required > 0) {
      state = 'red';
    } else if (paid < required) {
      state = 'yellow';
    } else {
      state = 'green';
    }
    if (state === 'red' || state === 'yellow') {
      debt += required - paid;
    }
    cells.push({
      id: payment?.id ?? null,
      student_id: studentId,
      year,
      month,
      paid,
      required,
      state,
    });
  }
  return { cells, debt };
}

const TIME_ZONE = 'Europe/Kyiv';

// "Today" of the club, whatever the time zone of the server is. YYYY-MM-DD
export const today = (now = new Date()): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);

// YYYY-MM-DD -> YYYY-MM
export const monthOf = (date: string): string => date.slice(0, 7);

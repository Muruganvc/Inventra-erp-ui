import { formatUiDate, formatUiDateTime } from './date-format';

describe('date formatting', () => {
  it('formats date-only values as day-month-year without adding a time', () => {
    expect(formatUiDate('2026-12-26')).toBe('26-12-2026');
  });

  it('formats date-time values with seconds in the requested timezone', () => {
    expect(formatUiDate('2026-12-26T11:36:35.904694+00:00', 'UTC')).toBe('26-12-2026 11:36:35');
    expect(formatUiDateTime('2026-12-26T11:36:35.904694+00:00', 'UTC')).toBe('26-12-2026 11:36:35');
  });
});

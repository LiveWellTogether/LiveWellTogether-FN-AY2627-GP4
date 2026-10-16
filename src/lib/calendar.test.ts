import { expect, it } from 'vitest';
import { calendarDays, shiftCalendar } from './calendar';

it('builds complete Monday-first month rows including leap day', () => {
  const leap = calendarDays('2024-02-20','month');
  expect(leap[0]).toBe('2024-01-29');
  expect(leap.at(-1)).toBe('2024-03-03');
  expect(leap).toContain('2024-02-29');
  expect(leap.length % 7).toBe(0);
  expect(new Set(leap).size).toBe(leap.length);
});
it('handles week and month navigation across years without month overflow', () => {
  expect(calendarDays('2026-01-01','week')).toEqual(['2025-12-29','2025-12-30','2025-12-31','2026-01-01','2026-01-02','2026-01-03','2026-01-04']);
  expect(shiftCalendar('2024-03-31','month',-1)).toBe('2024-02-01');
  expect(shiftCalendar('2025-12-31','month',1)).toBe('2026-01-01');
  expect(shiftCalendar('2026-01-01','week',-1)).toBe('2025-12-25');
});

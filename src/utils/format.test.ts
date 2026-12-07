import { describe, expect, it } from 'vitest';
import { getGreetingPeriod } from './format';

describe('Time-based greeting helper', () => {
  it('returns goodMorning, goodAfternoon, and goodEvening based on hour of day', () => {
    expect(getGreetingPeriod(new Date(2026, 11, 7, 7, 30))).toBe('goodMorning');
    expect(getGreetingPeriod(new Date(2026, 11, 7, 11, 59))).toBe('goodMorning');
    expect(getGreetingPeriod(new Date(2026, 11, 7, 12, 0))).toBe('goodAfternoon');
    expect(getGreetingPeriod(new Date(2026, 11, 7, 15, 45))).toBe('goodAfternoon');
    expect(getGreetingPeriod(new Date(2026, 11, 7, 17, 0))).toBe('goodEvening');
    expect(getGreetingPeriod(new Date(2026, 11, 7, 21, 15))).toBe('goodEvening');
  });
});

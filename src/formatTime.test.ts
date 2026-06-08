import { describe, it, expect } from 'vitest';
import { formatTime } from './formatTime';

describe('formatTime', () => {
  it('formats 0 seconds as "00:00"', () => {
    expect(formatTime(0)).toBe('00:00');
  });

  it('formats 59 seconds as "00:59"', () => {
    expect(formatTime(59)).toBe('00:59');
  });

  it('formats 60 seconds as "01:00"', () => {
    expect(formatTime(60)).toBe('01:00');
  });

  it('formats 61 seconds as "01:01"', () => {
    expect(formatTime(61)).toBe('01:01');
  });

  it('formats 90 seconds as "01:30"', () => {
    expect(formatTime(90)).toBe('01:30');
  });

  it('formats 3600 seconds as "60:00"', () => {
    expect(formatTime(3600)).toBe('60:00');
  });

  it('zero-pads minutes to at least 2 digits', () => {
    // 5 minutes 5 seconds
    expect(formatTime(305)).toBe('05:05');
  });

  it('output always matches MM:SS pattern', () => {
    const pattern = /^\d{2,}:\d{2}$/;
    [0, 1, 59, 60, 599, 3600].forEach(s => {
      expect(formatTime(s)).toMatch(pattern);
    });
  });
});

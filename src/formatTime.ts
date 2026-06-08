/**
 * Formats a duration in seconds as "MM:SS".
 *
 * MM = ⌊seconds / 60⌋, zero-padded to 2 digits
 * SS = seconds mod 60,  zero-padded to 2 digits
 *
 * Valid input range: non-negative integers in [0, 3600].
 * Examples:
 *   formatTime(0)    → "00:00"
 *   formatTime(59)   → "00:59"
 *   formatTime(60)   → "01:00"
 *   formatTime(3600) → "60:00"
 *
 * Validates: Requirements 4.2
 */
export function formatTime(seconds: number): string {
  const mm = Math.floor(seconds / 60);
  const ss = seconds % 60;
  return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

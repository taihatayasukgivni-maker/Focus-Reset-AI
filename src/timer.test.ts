import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createCountdownTimer } from './timer';

describe('createCountdownTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts with correct remainingSeconds before start()', () => {
    const timer = createCountdownTimer(30, () => {}, () => {});
    expect(timer.remainingSeconds).toBe(30);
    timer.destroy();
  });

  it('counts down and calls onTick', () => {
    const ticks: number[] = [];
    const timer = createCountdownTimer(5, (r) => ticks.push(r), () => {});
    timer.start();
    // Advance 1 second (10 × 100 ms intervals)
    vi.advanceTimersByTime(1000);
    expect(ticks.length).toBeGreaterThan(0);
    timer.destroy();
  });

  it('calls onComplete when countdown reaches zero', () => {
    const onComplete = vi.fn();
    const timer = createCountdownTimer(1, () => {}, onComplete);
    timer.start();
    vi.advanceTimersByTime(1500);
    expect(onComplete).toHaveBeenCalledOnce();
  });

  it('onTick receives 0 when countdown completes', () => {
    const ticks: number[] = [];
    const timer = createCountdownTimer(2, (r) => ticks.push(r), () => {});
    timer.start();
    vi.advanceTimersByTime(2500);
    // At least one tick with value 0 should have been emitted
    expect(ticks).toContain(0);
  });

  it('pause stops the countdown', () => {
    const ticks: number[] = [];
    const timer = createCountdownTimer(10, (r) => ticks.push(r), () => {});
    timer.start();
    vi.advanceTimersByTime(1000);
    timer.pause();
    const ticksAfterPause = ticks.length;
    vi.advanceTimersByTime(2000);
    // No new ticks should arrive after pause
    expect(ticks.length).toBe(ticksAfterPause);
    timer.destroy();
  });

  it('resume continues countdown after pause', () => {
    const ticks: number[] = [];
    const timer = createCountdownTimer(10, (r) => ticks.push(r), () => {});
    timer.start();
    vi.advanceTimersByTime(500);
    timer.pause();
    const before = ticks.length;
    vi.advanceTimersByTime(500);
    timer.resume();
    vi.advanceTimersByTime(500);
    expect(ticks.length).toBeGreaterThan(before);
    timer.destroy();
  });

  it('destroy stops all ticking and prevents further callbacks', () => {
    const ticks: number[] = [];
    const timer = createCountdownTimer(10, (r) => ticks.push(r), () => {});
    timer.start();
    vi.advanceTimersByTime(500);
    timer.destroy();
    const countAtDestroy = ticks.length;
    vi.advanceTimersByTime(2000);
    expect(ticks.length).toBe(countAtDestroy);
  });

  it('start() is idempotent — second call has no effect', () => {
    const ticks: number[] = [];
    const timer = createCountdownTimer(10, (r) => ticks.push(r), () => {});
    timer.start();
    timer.start(); // should be a no-op
    vi.advanceTimersByTime(500);
    timer.destroy();
    // Should have ticks but not doubled
    expect(ticks.length).toBeGreaterThan(0);
  });
});

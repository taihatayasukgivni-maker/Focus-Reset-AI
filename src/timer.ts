import type { TimerHandle } from './types';

/**
 * Creates a countdown timer that uses `Date.now()` snapshots for elapsed-time
 * computation (immune to `setInterval` drift) and automatically pauses/resumes
 * when the page visibility changes.
 *
 * @param durationSeconds  Total countdown duration in seconds.
 * @param onTick           Called on every ~100 ms tick with remaining seconds.
 * @param onComplete       Called once when the countdown reaches zero.
 * @returns                A {@link TimerHandle} with start/pause/resume/destroy.
 */
export function createCountdownTimer(
  durationSeconds: number,
  onTick: (remaining: number) => void,
  onComplete: () => void,
): TimerHandle {
  const durationMs = durationSeconds * 1000;

  // Ms already elapsed across completed foreground runs.
  let accumulatedMs = 0;

  // `Date.now()` at the moment the timer was last started or resumed.
  // null means the timer is not currently running.
  let startTimestamp: number | null = null;

  // The active setInterval handle; null when paused / not started.
  let intervalId: ReturnType<typeof setInterval> | null = null;

  // Whether the timer has been destroyed (prevents re-use after completion).
  let destroyed = false;

  // ----- helpers -------------------------------------------------------

  function totalElapsedMs(): number {
    if (startTimestamp === null) {
      return accumulatedMs;
    }
    return accumulatedMs + (Date.now() - startTimestamp);
  }

  function getRemainingSeconds(): number {
    const remaining = durationMs - totalElapsedMs();
    return Math.ceil(Math.max(0, remaining) / 1000);
  }

  function stopInterval(): void {
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  function startInterval(): void {
    stopInterval();
    intervalId = setInterval(() => {
      const remaining = getRemainingSeconds();
      onTick(remaining);
      if (remaining <= 0) {
        handle.destroy();
        onComplete();
      }
    }, 100);
  }

  // ----- visibility change handler -------------------------------------

  function handleVisibilityChange(): void {
    if (destroyed) return;

    if (document.visibilityState === 'hidden') {
      // Page moved to background — pause without going through public pause()
      // to avoid resetting startTimestamp if already paused.
      if (startTimestamp !== null) {
        accumulatedMs += Date.now() - startTimestamp;
        startTimestamp = null;
        stopInterval();
      }
    } else {
      // Page returned to foreground — resume if we were running before.
      if (startTimestamp === null && !destroyed && accumulatedMs < durationMs) {
        startTimestamp = Date.now();
        startInterval();
      }
    }
  }

  document.addEventListener('visibilitychange', handleVisibilityChange);

  // ----- public handle -------------------------------------------------

  const handle: TimerHandle = {
    start(): void {
      if (destroyed) return;
      // start() is equivalent to resume() from zero accumulated — only call
      // once; subsequent calls are no-ops (idempotent guard via startTimestamp).
      if (startTimestamp !== null) return; // already running
      startTimestamp = Date.now();
      startInterval();
    },

    pause(): void {
      if (destroyed) return;
      if (startTimestamp === null) return; // already paused
      accumulatedMs += Date.now() - startTimestamp;
      startTimestamp = null;
      stopInterval();
    },

    resume(): void {
      if (destroyed) return;
      if (startTimestamp !== null) return; // already running
      startTimestamp = Date.now();
      startInterval();
    },

    destroy(): void {
      if (destroyed) return;
      destroyed = true;
      stopInterval();
      startTimestamp = null;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    },

    get remainingSeconds(): number {
      return getRemainingSeconds();
    },
  };

  return handle;
}

/**
 * Audio Cue Engine
 *
 * Plays a short soft chime when transitioning between activities.
 * The audio file is bundled as a static asset at /assets/transition.mp3.
 *
 * If playback is blocked (e.g., autoplay policy) or the file fails to load,
 * the error is silently swallowed so the session continues unaffected.
 */

/**
 * Plays the transition audio cue.
 *
 * Returns a Promise<void> that resolves when playback ends or on any error.
 * Never rejects — all failures are caught and treated as a silent no-op.
 */
export async function playTransitionCue(): Promise<void> {
  return new Promise<void>((resolve) => {
    try {
      const audio = new Audio('/assets/transition.mp3');
      audio.addEventListener('ended', () => resolve(), { once: true });
      audio.addEventListener('error', () => resolve(), { once: true });

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Autoplay policy or other browser restriction — silently no-op.
          resolve();
        });
      }
    } catch {
      // Synchronous errors (e.g., Audio not supported) — silently no-op.
      resolve();
    }
  });
}

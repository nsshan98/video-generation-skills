/**
 * BeatSync — Zero-model mathematical audio beat synchronization and quantization
 * Converts musical BPM to exact Remotion frame intervals.
 */

export interface BeatTiming {
  bpm: number;
  fps: number;
  framesPerBeat: number;
  framesPerBar: number;
  framesPerHalfBeat: number;
  framesPerQuarterBeat: number;
}

export function calculateBeatTiming(bpm: number = 120, fps: number = 30): BeatTiming {
  const safeBpm = Math.max(40, Math.min(240, bpm));
  const framesPerBeat = (60 / safeBpm) * fps;
  return {
    bpm: safeBpm,
    fps,
    framesPerBeat,
    framesPerBar: framesPerBeat * 4,
    framesPerHalfBeat: framesPerBeat / 2,
    framesPerQuarterBeat: framesPerBeat / 4,
  };
}

/**
 * Snaps any arbitrary frame to the nearest musical beat or sub-division.
 * @param frame The target frame number
 * @param bpm Beats per minute (e.g. 120, 128)
 * @param fps Frame rate (default 30)
 * @param division 1 = full beat, 0.5 = eighth note (half beat), 4 = 1 full bar
 */
export function snapToBeat(
  frame: number,
  bpm: number = 120,
  fps: number = 30,
  division: number = 1
): number {
  const { framesPerBeat } = calculateBeatTiming(bpm, fps);
  const interval = framesPerBeat * division;
  return Math.round(frame / interval) * interval;
}

/**
 * Returns a normalized 0..1 pulse value that spikes on every downbeat and smoothly decays.
 * Ideal for subtle border glows, card scale punches, or camera tremors on kick drums.
 */
export function getBeatPulse(frame: number, bpm: number = 120, fps: number = 30): number {
  const { framesPerBeat } = calculateBeatTiming(bpm, fps);
  const beatProgress = (frame % framesPerBeat) / framesPerBeat;
  // Fast attack (first 15%), smooth exponential decay
  if (beatProgress < 0.15) {
    return beatProgress / 0.15;
  }
  return Math.pow(1 - (beatProgress - 0.15) / 0.85, 2.5);
}

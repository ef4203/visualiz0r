import type { BeatState } from '../audio/types.ts'

/** Updates a `.beat` element per frame: the dot flashes with the pulse, the text shows the tempo once locked. */
export function showBeat(el: HTMLElement | null, beat: BeatState) {
  if (!el) return
  el.style.setProperty('--pulse', beat.pulse.toFixed(2))
  const text = beat.bpm > 0 ? `${Math.round(beat.bpm)} BPM` : '– BPM'
  if (el.textContent !== text) el.textContent = text
}

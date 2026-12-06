/**
 * Generator musik ambient chime pentatonik lembut berbasis Web Audio API.
 * Hanya aktif saat pengguna menekan tombol "Putar Musik" (tanpa autoplay paksa).
 */

const PENTATONIC_FREQS = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];

export function createAmbientChimePlayer() {
  let audioCtx = null;
  let intervalId = null;
  let stepIndex = 0;

  function playSoftNote() {
    if (!audioCtx || audioCtx.state !== 'running') return;

    const now = audioCtx.currentTime;
    const freq = PENTATONIC_FREQS[stepIndex % PENTATONIC_FREQS.length];
    stepIndex += 1;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + 2.3);
  }

  async function start() {
    const AudioCtxClass =
      window.AudioContext || window.webkitAudioContext || null;
    if (!AudioCtxClass) {
      return false;
    }

    if (!audioCtx) {
      audioCtx = new AudioCtxClass();
    }
    if (audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }

    playSoftNote();
    if (!intervalId) {
      intervalId = window.setInterval(playSoftNote, 2400);
    }
    return true;
  }

  function stop() {
    if (intervalId) {
      window.clearInterval(intervalId);
      intervalId = null;
    }
    if (audioCtx) {
      audioCtx.close().catch(() => {});
      audioCtx = null;
    }
  }

  return { start, stop };
}

import { useEffect, useRef, useState } from 'react';
import { createAmbientChimePlayer } from '../../utils/ambientChime.js';

export default function MusicToggleButton({ musicUrl = '', musicLabel = '' }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);
  const chimeRef = useRef(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (chimeRef.current) {
        chimeRef.current.stop();
        chimeRef.current = null;
      }
    };
  }, []);

  async function handleToggle() {
    if (isPlaying) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (chimeRef.current) {
        chimeRef.current.stop();
      }
      setIsPlaying(false);
      return;
    }

    if (musicUrl) {
      try {
        if (!audioRef.current) {
          const audio = new Audio(musicUrl);
          audio.loop = true;
          audio.volume = 0.55;
          audioRef.current = audio;
        }
        await audioRef.current.play();
        setIsPlaying(true);
        return;
      } catch {
        // Fallback aman ke ambient chime jika URL audio diblokir browser
      }
    }

    if (!chimeRef.current) {
      chimeRef.current = createAmbientChimePlayer();
    }
    try {
      const started = await chimeRef.current.start();
      setIsPlaying(Boolean(started));
    } catch {
      setIsPlaying(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={isPlaying}
      className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors duration-150 ${
        isPlaying
          ? 'border-pine bg-pine text-card'
          : 'border-hairline bg-paper text-ink hover:border-ink'
      }`}
    >
      {isPlaying ? (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <rect x="3" y="2.5" width="2.75" height="9" rx="0.5" fill="currentColor" />
          <rect x="8.25" y="2.5" width="2.75" height="9" rx="0.5" fill="currentColor" />
        </svg>
      ) : (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M4 2.5L11.5 7L4 11.5V2.5Z" fill="currentColor" />
        </svg>
      )}
      <span>{isPlaying ? 'Jeda Musik' : 'Putar Musik'}</span>
      {musicLabel && (
        <span
          className={`hidden font-mono text-xs sm:inline ${
            isPlaying ? 'text-card/85' : 'text-muted'
          }`}
        >
          · {musicLabel}
        </span>
      )}
    </button>
  );
}

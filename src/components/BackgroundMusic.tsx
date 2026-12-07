import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

const MUTE_STORAGE_KEY = 'parforium-music-muted';
const MUSIC_SRC = '/audio/christmas-music-2.mp3';
const VOLUME = 0.35;

export const BackgroundMusic = () => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [muted, setMuted] = useState(() => {
    try {
      localStorage.removeItem(MUTE_STORAGE_KEY);
      return sessionStorage.getItem(MUTE_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = VOLUME;
    audio.muted = muted;
    if (muted) {
      audio.pause();
      return;
    }

    // Browsers block audible autoplay until the visitor interacts with the page,
    // so retry on the first click / tap / keypress.
    const events = ['pointerdown', 'keydown', 'touchstart'] as const;
    const startOnInteraction = () => {
      audio.play().catch(() => undefined);
      events.forEach((e) => window.removeEventListener(e, startOnInteraction));
    };

    audio.play().catch(() => {
      events.forEach((e) => window.addEventListener(e, startOnInteraction, { once: true }));
    });

    return () => events.forEach((e) => window.removeEventListener(e, startOnInteraction));
  }, [muted]);

  const toggle = () => {
    setMuted((prev) => {
      const next = !prev;
      try {
        sessionStorage.setItem(MUTE_STORAGE_KEY, next ? '1' : '0');
      } catch {
        /* storage unavailable */
      }
      return next;
    });
  };

  return (
    <>
      <audio ref={audioRef} src={MUSIC_SRC} loop preload="none" />
      <button
        type="button"
        onClick={toggle}
        aria-label={muted ? 'Unmute background music' : 'Mute background music'}
        aria-pressed={muted}
        className="fixed bottom-4 left-4 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background/90 text-foreground shadow-md backdrop-blur transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {muted ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
      </button>
    </>
  );
};

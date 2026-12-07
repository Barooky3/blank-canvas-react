import { useEffect, useState } from 'react';

const getChristmasEnd = () => new Date(new Date().getFullYear(), 11, 26, 0, 0, 0);

const getRemaining = () => Math.max(0, getChristmasEnd().getTime() - Date.now());

const pad = (n: number) => String(n).padStart(2, '0');

export const ChristmasCountdown = () => {
  const [remaining, setRemaining] = useState(getRemaining);

  useEffect(() => {
    const id = window.setInterval(() => setRemaining(getRemaining()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (remaining <= 0) return null;

  const totalSeconds = Math.floor(remaining / 1000);
  const units = [
    { value: Math.floor(totalSeconds / 86400), label: 'd' },
    { value: Math.floor((totalSeconds % 86400) / 3600), label: 'h' },
    { value: Math.floor((totalSeconds % 3600) / 60), label: 'm' },
    { value: totalSeconds % 60, label: 's' },
  ];

  return (
    <div
      className="flex w-full items-center justify-center gap-2 border border-t-0 border-festive-gold/60 bg-festive/80 px-3 py-1.5 backdrop-blur-sm"
      role="timer"
      aria-label={`Christmas Market ends in ${units[0].value} days ${units[1].value} hours ${units[2].value} minutes`}
    >
      <span className="text-[9px] font-medium uppercase tracking-[0.2em] text-festive-foreground/70">Ends in</span>
      <span className="flex items-baseline gap-1.5 font-mono text-xs tabular-nums text-festive-gold" aria-hidden="true">
        {units.map((u) => (
          <span key={u.label}>
            {pad(u.value)}
            <span className="text-[9px] text-festive-foreground/60">{u.label}</span>
          </span>
        ))}
      </span>
    </div>
  );
};

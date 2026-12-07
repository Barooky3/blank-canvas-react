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
    { value: Math.floor(totalSeconds / 86400), label: 'Days' },
    { value: Math.floor((totalSeconds % 86400) / 3600), label: 'Hrs' },
    { value: Math.floor((totalSeconds % 3600) / 60), label: 'Min' },
    { value: totalSeconds % 60, label: 'Sec' },
  ];

  return (
    <div
      className="flex w-full flex-col items-center gap-1.5 pt-2.5"
      role="timer"
      aria-label={`Christmas Market ends in ${units[0].value} days ${units[1].value} hours ${units[2].value} minutes`}
    >
      <div className="flex w-full items-center gap-2" aria-hidden="true">
        <span className="h-px flex-1 bg-gradient-to-r from-transparent to-festive-gold/50" />
        <span className="text-[9px] font-medium uppercase tracking-[0.3em] text-festive-gold/90">Ends Christmas Day</span>
        <span className="h-px flex-1 bg-gradient-to-l from-transparent to-festive-gold/50" />
      </div>
      <div className="flex items-start" aria-hidden="true">
        {units.map((u, i) => (
          <div key={u.label} className="flex items-start">
            {i > 0 && <span className="px-1 font-display text-base leading-6 text-festive-gold/40">:</span>}
            <div className="flex w-9 flex-col items-center">
              <span className="font-display text-lg leading-6 tabular-nums text-white">{pad(u.value)}</span>
              <span className="text-[8px] uppercase tracking-[0.2em] text-white/50">{u.label}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

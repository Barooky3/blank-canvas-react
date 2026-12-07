import { useId } from 'react';
import { cn } from '@/lib/utils';

export const SantaHat = ({ className }: { className?: string }) => {
  const uid = useId().replace(/:/g, '');
  const id = (name: string) => `${name}-${uid}`;

  return (
    <svg
      viewBox="0 0 230 180"
      className={cn('pointer-events-none select-none overflow-visible', className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id('velvet')} x1="0.1" y1="0.1" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#d4313a" />
          <stop offset="45%" stopColor="#a8141f" />
          <stop offset="100%" stopColor="#5e0910" />
        </linearGradient>
        <linearGradient id={id('sheen')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="50%" stopColor="#ffd9d9" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id('base-shade')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="60%" stopColor="#3a0408" stopOpacity="0" />
          <stop offset="100%" stopColor="#3a0408" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id={id('fur')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="70%" stopColor="#eceae6" />
          <stop offset="100%" stopColor="#c9c5bf" />
        </linearGradient>
        <radialGradient id={id('pom')} cx="38%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="75%" stopColor="#e9e6e1" />
          <stop offset="100%" stopColor="#bdb8b1" />
        </radialGradient>
        <filter id={id('fluff')} x="-15%" y="-30%" width="130%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id={id('shadow')} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#000000" floodOpacity="0.45" />
        </filter>
      </defs>

      <g filter={`url(#${id('shadow')})`}>
        <path
          d="M30 140 C 34 96, 60 56, 104 36 C 138 21, 176 24, 198 46 C 210 58, 214 76, 210 94 C 202 80, 190 72, 176 72 C 180 96, 184 118, 188 140 Z"
          fill={`url(#${id('velvet')})`}
        />
        <path
          d="M176 72 C 190 72, 202 80, 210 94 C 206 86, 196 78, 184 76 C 186 98, 188 120, 190 140 L 188 140 C 184 118, 180 96, 176 72 Z"
          fill="#3a0408"
          opacity="0.5"
        />
        <path
          d="M118 44 C 146 40, 168 50, 176 72 C 158 60, 138 56, 118 60 Z"
          fill="#3a0408"
          opacity="0.28"
        />
        <path
          d="M56 124 C 64 92, 84 64, 118 46"
          stroke={`url(#${id('sheen')})`}
          strokeWidth="14"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M30 140 C 34 96, 60 56, 104 36 C 138 21, 176 24, 198 46 C 210 58, 214 76, 210 94 C 202 80, 190 72, 176 72 C 180 96, 184 118, 188 140 Z"
          fill={`url(#${id('base-shade')})`}
        />

        <g filter={`url(#${id('fluff')})`}>
          <path
            d="M20 138 C 60 118, 158 116, 200 136 C 206 140, 206 156, 198 160 C 156 144, 62 144, 24 162 C 14 158, 12 142, 20 138 Z"
            fill={`url(#${id('fur')})`}
          />
          <circle cx="208" cy="102" r="15" fill={`url(#${id('pom')})`} />
        </g>
        <path
          d="M28 146 C 70 132, 150 130, 194 144"
          stroke="#ffffff"
          strokeOpacity="0.7"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </svg>
  );
};

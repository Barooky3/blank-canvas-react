import { cn } from '@/lib/utils';

export const SantaHat = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 206 160"
    className={cn('pointer-events-none select-none drop-shadow-xl', className)}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="santa-hat-red" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#e23a3a" />
        <stop offset="55%" stopColor="#c21f26" />
        <stop offset="100%" stopColor="#8e1219" />
      </linearGradient>
      <radialGradient id="santa-hat-fur" cx="40%" cy="35%" r="75%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="100%" stopColor="#e4e4e8" />
      </radialGradient>
    </defs>

    <path
      d="M24 136 C 30 78, 70 32, 128 22 C 160 17, 186 30, 190 60 C 180 50, 166 48, 154 54 C 166 82, 172 110, 176 136 Z"
      fill="url(#santa-hat-red)"
    />
    <path
      d="M154 54 C 166 82, 172 110, 176 136 L 150 130 C 148 104, 142 80, 132 60 C 140 54, 147 53, 154 54 Z"
      fill="#7a0f15"
      opacity="0.35"
    />
    <path
      d="M58 112 C 70 78, 96 50, 128 36"
      stroke="#ffffff"
      strokeOpacity="0.18"
      strokeWidth="6"
      strokeLinecap="round"
      fill="none"
    />

    <path
      d="M14 145 Q 100 97 186 145"
      stroke="#b9b9c2"
      strokeWidth="22"
      strokeLinecap="round"
      fill="none"
      transform="translate(0 3)"
    />
    <path
      d="M14 145 Q 100 97 186 145"
      stroke="url(#santa-hat-fur)"
      strokeWidth="22"
      strokeLinecap="round"
      fill="none"
    />

    <circle cx="190" cy="66" r="13" fill="#c6c6ce" transform="translate(1 2)" />
    <circle cx="190" cy="66" r="13" fill="url(#santa-hat-fur)" />
  </svg>
);

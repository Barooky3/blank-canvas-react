import { cn } from '@/lib/utils';

export const SantaHat = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 200 150"
    className={cn('pointer-events-none select-none', className)}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path
      d="M44 118 C 60 72, 98 34, 142 30 C 168 28, 184 46, 181 70 C 172 58, 158 52, 147 54 C 155 74, 160 94, 160 112"
      fill="rgb(12 10 12 / 0.55)"
      strokeWidth="3"
    />
    <path d="M78 104 C 92 76, 114 56, 138 46" strokeWidth="1.5" opacity="0.55" />
    <circle cx="181" cy="80" r="10" fill="rgb(12 10 12 / 0.55)" strokeWidth="3" />
    <path
      d="M20 128 Q 100 92 180 128 A 7 7 0 0 1 178 141 Q 100 108 22 141 A 7 7 0 0 1 20 128 Z"
      fill="rgb(12 10 12 / 0.6)"
      strokeWidth="3"
    />
    <path d="M34 133 Q 100 102 166 133" strokeWidth="1.5" strokeDasharray="0.5 7" />
  </svg>
);

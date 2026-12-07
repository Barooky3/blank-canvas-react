import { cn } from '@/lib/utils';

export const SantaHat = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 220 170"
    className={cn('pointer-events-none select-none', className)}
    aria-hidden="true"
  >
    <path
      d="M28 128 C 45 55, 105 12, 160 28 C 192 38, 202 74, 194 106 C 186 80, 168 62, 150 60 C 170 85, 182 108, 190 128 Z"
      fill="hsl(var(--accent))"
    />
    <path
      d="M150 60 C 170 85, 182 108, 190 128 L 160 128 C 162 100, 156 78, 150 60 Z"
      fill="hsl(var(--foreground) / 0.12)"
      style={{ mixBlendMode: 'multiply' }}
    />
    <path
      d="M60 110 C 75 70, 110 42, 150 38"
      fill="none"
      stroke="hsl(0 0% 100% / 0.18)"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <rect x="14" y="118" width="190" height="34" rx="17" fill="#fff" />
    <circle cx="194" cy="108" r="17" fill="#fff" />
  </svg>
);

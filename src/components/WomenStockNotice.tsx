import { Info } from 'lucide-react';
import { cn } from '@/lib/utils';

export function WomenStockNotice({ className }: { className?: string }) {
  return (
    <div
      role="note"
      className={cn(
        'flex items-start gap-3 border border-border bg-secondary/60 px-4 py-3 text-sm leading-relaxed text-muted-foreground',
        className,
      )}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
      <p className="text-pretty">
        Apologies for the lack of perfumes for her, supplier currently has limited stock for those but we&apos;ll work on
        adding more in the future.
      </p>
    </div>
  );
}

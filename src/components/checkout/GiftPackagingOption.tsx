import { Check, Gift } from 'lucide-react';
import { cn } from '@/lib/utils';

export const GIFT_PACKAGING_FEE = 2;

export type GiftPackagingMode = 'together' | 'separate';

export interface GiftPackagingState {
  enabled: boolean;
  mode: GiftPackagingMode;
  excludedKeys: string[];
}

export const DEFAULT_GIFT_PACKAGING: GiftPackagingState = {
  enabled: false,
  mode: 'together',
  excludedKeys: [],
};

export interface GiftPackagingLine {
  key: string;
  name: string;
  image: string;
  quantity: number;
  selectedMl?: number;
}

interface GiftPackagingOptionProps {
  lines: GiftPackagingLine[];
  value: GiftPackagingState;
  onChange: (next: GiftPackagingState) => void;
  formatPrice: (amount: number) => string;
}

export const getWrappedLines = (lines: GiftPackagingLine[], state: GiftPackagingState) =>
  state.enabled ? lines.filter((l) => !state.excludedKeys.includes(l.key)) : [];

export const describeGiftPackaging = (lines: GiftPackagingLine[], state: GiftPackagingState): string | null => {
  const wrapped = getWrappedLines(lines, state);
  if (wrapped.length === 0) return null;
  const names = wrapped
    .map((l) => `${l.quantity > 1 ? `${l.quantity}x ` : ''}${l.name}${l.selectedMl ? ` ${l.selectedMl}ml` : ''}`)
    .join(', ');
  const totalBottles = lines.reduce((sum, l) => sum + l.quantity, 0);
  if (totalBottles <= 1) return `Christmas gift packaging: ${names}`;
  const modeLabel = state.mode === 'together' ? 'all in one gift box' : 'each wrapped separately';
  return `Christmas gift packaging (${modeLabel}): ${names}`;
};

export const GiftPackagingOption = ({ lines, value, onChange, formatPrice }: GiftPackagingOptionProps) => {
  const totalBottles = lines.reduce((sum, l) => sum + l.quantity, 0);
  const hasMultiple = totalBottles > 1;
  const wrappedCount = getWrappedLines(lines, value).length;

  const toggleLine = (key: string) => {
    const excluded = value.excludedKeys.includes(key)
      ? value.excludedKeys.filter((k) => k !== key)
      : [...value.excludedKeys, key];
    const allExcluded = lines.every((l) => excluded.includes(l.key));
    onChange(allExcluded ? { ...value, enabled: false, excludedKeys: [] } : { ...value, excludedKeys: excluded });
  };

  return (
    <div className="mt-4 pt-3 border-t border-border">
      <button
        type="button"
        role="switch"
        aria-checked={value.enabled}
        onClick={() => onChange({ ...value, enabled: !value.enabled, excludedKeys: [] })}
        className={cn(
          'w-full text-left flex items-center gap-3 rounded-md border px-3 py-3 transition-colors',
          value.enabled ? 'border-accent bg-accent/5' : 'border-border bg-background hover:border-accent/50',
        )}
      >
        <span className="h-9 w-9 rounded-md bg-accent/10 flex items-center justify-center flex-shrink-0">
          <Gift className="h-4 w-4 text-accent" />
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground">Christmas gift packaging</p>
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            Optional Christmas packaging if this is a gift for someone else.
          </p>
        </div>
        <span className="text-sm font-semibold text-foreground">+{formatPrice(GIFT_PACKAGING_FEE)}</span>
        <span
          aria-hidden="true"
          className={cn(
            'h-5 w-5 rounded border flex items-center justify-center flex-shrink-0',
            value.enabled ? 'bg-accent border-accent text-accent-foreground' : 'border-muted-foreground/50',
          )}
        >
          {value.enabled && <Check className="h-3.5 w-3.5" />}
        </span>
      </button>

      {value.enabled && hasMultiple && (
        <div className="mt-3 rounded-md border border-border bg-muted/20 p-3 flex flex-col gap-3">
          <fieldset className="flex flex-col gap-2">
            <legend className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              How should we pack them?
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {([
                { id: 'together' as const, label: 'One gift box', hint: 'Everything together' },
                { id: 'separate' as const, label: 'Separate wrapping', hint: 'Each one on its own' },
              ]).map((opt) => {
                const selected = value.mode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onChange({ ...value, mode: opt.id })}
                    className={cn(
                      'text-left rounded-md border px-3 py-2 transition-colors',
                      selected ? 'border-accent bg-accent/5' : 'border-border bg-background hover:border-accent/50',
                    )}
                  >
                    <p className="text-xs font-medium text-foreground">{opt.label}</p>
                    <p className="text-[10px] text-muted-foreground">{opt.hint}</p>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="flex flex-col gap-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Which ones get wrapped? ({wrappedCount}/{lines.length})
            </p>
            {lines.map((line) => {
              const checked = !value.excludedKeys.includes(line.key);
              return (
                <label
                  key={line.key}
                  className="flex items-center gap-2.5 rounded-md bg-background border border-border px-2.5 py-2 cursor-pointer hover:border-accent/50"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleLine(line.key)}
                    className="h-4 w-4 accent-[hsl(var(--accent))]"
                  />
                  <img src={line.image} alt="" className="w-7 h-8 object-contain bg-secondary/50 rounded" />
                  <span className="flex-1 min-w-0 text-xs text-foreground truncate">
                    {line.quantity > 1 && `${line.quantity}× `}{line.name}
                    {line.selectedMl ? <span className="text-muted-foreground"> · {line.selectedMl}ml</span> : null}
                  </span>
                </label>
              );
            })}
            <p className="text-[10px] text-muted-foreground leading-relaxed">
              Untick anything you&apos;re keeping for yourself. One flat fee of {formatPrice(GIFT_PACKAGING_FEE)}.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

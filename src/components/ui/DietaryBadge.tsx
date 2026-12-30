import type { DietaryType } from '../../types';

interface DietaryBadgeProps {
  dietary: DietaryType;
  compact?: boolean;
}

export function DietaryBadge({ dietary, compact = false }: DietaryBadgeProps) {
  const isVeg = dietary === 'veg';
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold micro-tag border ${
        isVeg
          ? 'bg-[var(--veg-bg)] text-[var(--veg-fg)] border-[var(--veg-border)]'
          : 'bg-[var(--nonveg-bg)] text-[var(--nonveg-fg)] border-[var(--nonveg-border)]'
      }`}
    >
      <span
        className={`inline-flex items-center justify-center w-3.5 h-3.5 rounded-[3px] border ${
          isVeg ? 'border-[var(--veg-fg)]' : 'border-[var(--nonveg-fg)]'
        }`}
        aria-hidden="true"
      >
        {isVeg ? (
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--veg-fg)]" />
        ) : (
          <span
            className="w-0 h-0 border-l-[3.5px] border-r-[3.5px] border-b-[6px] border-l-transparent border-r-transparent border-b-[var(--nonveg-fg)]"
          />
        )}
      </span>
      {!compact && <span>{isVeg ? 'Veg' : 'Non-Veg'}</span>}
      {compact && <span className="sr-only">{isVeg ? 'Vegetarian' : 'Non-Vegetarian'}</span>}
    </span>
  );
}

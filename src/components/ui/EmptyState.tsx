import React from 'react';
import { UtensilsCrossed } from 'lucide-react';
import { Button } from './Button';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="rounded-[var(--radius-outer)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-6 py-12 text-center flex flex-col items-center max-w-md mx-auto">
      <div
        className="w-16 h-16 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--brand-primary)] mb-4"
        aria-hidden="true"
      >
        {icon ?? <UtensilsCrossed className="h-7 w-7" />}
      </div>
      <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-2">{title}</h2>
      <p className="text-sm text-[var(--text-secondary)] mb-6 leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

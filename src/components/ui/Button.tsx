import React from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  loadingText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

function getButtonClasses({
  variant = 'primary',
  size = 'md',
  disabled = false,
  fullWidth = false,
  className = '',
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
}) {
  const sizeClasses = {
    sm: 'min-h-[40px] px-3.5 py-2 text-sm gap-1.5 rounded-[var(--radius-control)]',
    md: 'min-h-[48px] px-5 py-2.5 text-[0.95rem] gap-2 rounded-[var(--radius-control)]',
    lg: 'min-h-[54px] px-7 py-3.5 text-base gap-2.5 rounded-[var(--radius-card)]',
  }[size];

  const variantClasses = {
    primary:
      'bg-[var(--brand-primary)] text-[var(--brand-primary-ink)] font-semibold shadow-[var(--shadow-glow)] hover:bg-[var(--brand-primary-hover)] hover:-translate-y-0.5',
    secondary:
      'bg-[var(--bg-subtle)] text-[var(--text-primary)] font-semibold border border-[var(--border-subtle)] hover:bg-[var(--bg-interactive)] hover:border-[var(--border-strong)]',
    outline:
      'bg-transparent text-[var(--text-primary)] font-semibold border border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]',
    ghost:
      'bg-transparent text-[var(--text-secondary)] font-medium hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]',
    danger:
      'bg-[var(--nonveg-bg)] text-[var(--nonveg-fg)] font-semibold border border-[var(--nonveg-border)] hover:brightness-110',
  }[variant];

  const stateClasses = disabled
    ? 'opacity-55 cursor-not-allowed pointer-events-none'
    : 'cursor-pointer active:scale-[0.98]';

  return `inline-flex items-center justify-center select-none no-underline transition-all duration-150 ease-[var(--ease-tactile)] ${sizeClasses} ${variantClasses} ${stateClasses} ${
    fullWidth ? 'w-full' : ''
  } ${className}`;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      loadingText,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      className = '',
      children,
      type = 'button',
      onClick,
      ...rest
    },
    ref
  ) => {
    const isDisabled = Boolean(disabled || isLoading);
    const classes = getButtonClasses({ variant, size, disabled: isDisabled, fullWidth, className });

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-disabled={isDisabled || undefined}
        aria-busy={isLoading || undefined}
        onClick={isDisabled ? undefined : onClick}
        className={classes}
        {...rest}
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
            <span>{loadingText ?? children}</span>
          </>
        ) : (
          <>
            {leftIcon && <span className="shrink-0" aria-hidden="true">{leftIcon}</span>}
            <span>{children}</span>
            {rightIcon && <span className="shrink-0" aria-hidden="true">{rightIcon}</span>}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

export interface LinkButtonProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export function LinkButton({
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  fullWidth = false,
  className = '',
  children,
  ...rest
}: LinkButtonProps) {
  return (
    <Link
      className={getButtonClasses({ variant, size, fullWidth, className })}
      {...rest}
    >
      {leftIcon && <span className="shrink-0" aria-hidden="true">{leftIcon}</span>}
      <span>{children}</span>
      {rightIcon && <span className="shrink-0" aria-hidden="true">{rightIcon}</span>}
    </Link>
  );
}

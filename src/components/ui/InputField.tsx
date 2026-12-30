import React, { useId, useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';

export interface InputFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string;
  hint?: string;
  error?: string;
  isValid?: boolean;
  id?: string;
  leftIcon?: React.ReactNode;
}

export const InputField = React.forwardRef<HTMLInputElement, InputFieldProps>(
  (
    {
      label,
      hint,
      error,
      isValid,
      id: providedId,
      type = 'text',
      required,
      leftIcon,
      className = '',
      onBlur,
      onChange,
      ...rest
    },
    ref
  ) => {
    const generatedId = useId();
    const id = providedId ?? generatedId;
    const hintId = `${id}-hint`;
    const errorId = `${id}-error`;

    const [touched, setTouched] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const isPassword = type === 'password';
    const effectiveType = isPassword && showPassword ? 'text' : type;

    const describedByIds: string[] = [];
    if (hint) describedByIds.push(hintId);
    if (error) describedByIds.push(errorId);

    return (
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={id}
          className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-1"
        >
          <span>{label}</span>
          {required && (
            <span className="text-[var(--nonveg-fg)]" aria-hidden="true">
              *
            </span>
          )}
        </label>

        {hint && (
          <p id={hintId} className="text-xs text-[var(--text-muted)] m-0">
            {hint}
          </p>
        )}

        <div className="relative flex items-center">
          {leftIcon && (
            <span
              className="absolute left-3.5 text-[var(--text-muted)] pointer-events-none"
              aria-hidden="true"
            >
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={id}
            type={effectiveType}
            required={required}
            data-touched={touched ? 'true' : 'false'}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={describedByIds.length ? describedByIds.join(' ') : undefined}
            onBlur={(e) => {
              setTouched(true);
              onBlur?.(e);
            }}
            onChange={(e) => {
              onChange?.(e);
            }}
            className={`hb-input ${leftIcon ? 'pl-10' : ''} ${
              isPassword || isValid ? 'pr-11' : ''
            } ${className}`}
            {...rest}
          />

          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-pressed={showPassword}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2 min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-interactive)] cursor-pointer"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          )}

          {!isPassword && isValid && !error && (
            <span
              className="absolute right-3.5 text-[var(--veg-fg)] pointer-events-none"
              aria-label="Valid"
            >
              <CheckCircle2 className="h-4 w-4" />
            </span>
          )}
        </div>

        {error && (
          <div
            id={errorId}
            role="status"
            className="flex items-start gap-1.5 text-xs font-medium text-[var(--nonveg-fg)] mt-0.5"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
      </div>
    );
  }
);

InputField.displayName = 'InputField';

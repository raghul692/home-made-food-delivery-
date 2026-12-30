import React, { Component, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AlertTriangle, ArrowUp, CheckCircle2, Info, WifiOff, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { Button } from '../ui/Button';

export function RouteProgress() {
  const { pathname } = useLocation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const startTimer = window.setTimeout(() => setVisible(true), 0);
    const endTimer = window.setTimeout(() => setVisible(false), 320);
    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(endTimer);
    };
  }, [pathname]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3px] z-50 bg-gradient-to-r from-[var(--brand-primary)] via-[var(--veg-fg)] to-[var(--brand-primary)] animate-pulse"
    />
  );
}

export function ToastContainer() {
  const toasts = useAppStore((s) => s.toasts);
  const dismissToast = useAppStore((s) => s.dismissToast);

  return (
    <div
      aria-live="polite"
      className="fixed bottom-24 left-4 right-4 lg:bottom-6 lg:left-6 lg:right-auto z-50 flex flex-col gap-2.5 max-w-sm lg:w-[calc(100vw-2rem)] pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto rounded-[var(--radius-card)] glass-surface-heavy p-3.5 shadow-2xl flex items-start gap-3 border border-[var(--border-strong)]"
        >
          <span className="mt-0.5 shrink-0" aria-hidden="true">
            {toast.variant === 'success' ? (
              <CheckCircle2 className="h-5 w-5 text-[var(--veg-fg)]" />
            ) : toast.variant === 'error' ? (
              <AlertTriangle className="h-5 w-5 text-[var(--nonveg-fg)]" />
            ) : (
              <Info className="h-5 w-5 text-[var(--brand-primary)]" />
            )}
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[var(--text-primary)] m-0">{toast.title}</p>
            {toast.description && (
              <p className="text-xs text-[var(--text-secondary)] mt-0.5 mb-0">{toast.description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

export function OfflineBanner() {
  const [offline, setOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const onOffline = () => setOffline(true);
    const onOnline = () => setOffline(false);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  if (!offline) return null;

  return (
    <div
      role="status"
      className="bg-[var(--warning-bg)] text-[var(--warning-fg)] border-b border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold flex items-center justify-center gap-2"
    >
      <WifiOff className="h-4 w-4" aria-hidden="true" />
      <span>You appear offline — Home Bites continues running smoothly from local browser storage.</span>
    </div>
  );
}

export function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 480);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll to top"
      className="hidden lg:inline-flex fixed bottom-6 left-6 z-40 min-h-[44px] min-w-[44px] rounded-full glass-surface-heavy items-center justify-center text-[var(--text-primary)] hover:border-[var(--brand-primary)] cursor-pointer shadow-lg"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}

export class ErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  state = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg-canvas)] text-[var(--text-primary)]">
          <div className="max-w-md w-full rounded-[var(--radius-outer)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-8 text-center space-y-4">
            <AlertTriangle className="h-10 w-10 text-[var(--nonveg-fg)] mx-auto" aria-hidden="true" />
            <h1 className="text-2xl font-display font-bold m-0">Something stumbled in the kitchen</h1>
            <p className="text-sm text-[var(--text-secondary)] m-0">
              {this.state.message || 'An unexpected rendering issue occurred.'}
            </p>
            <Button
              variant="primary"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.href = '/';
              }}
            >
              Recover &amp; Return Home
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

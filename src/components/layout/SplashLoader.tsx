import { useEffect } from 'react';
import { ChefHat } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { Button } from '../ui/Button';

export function SplashLoader() {
  const hasSeenSplash = useAppStore((s) => s.hasSeenSplash);
  const markSplashSeen = useAppStore((s) => s.markSplashSeen);
  const reducedMotion = useAppStore((s) => s.preferences.reducedMotion);

  useEffect(() => {
    if (hasSeenSplash) return;
    const timer = window.setTimeout(() => {
      markSplashSeen();
    }, reducedMotion ? 300 : 1100);
    return () => window.clearTimeout(timer);
  }, [hasSeenSplash, markSplashSeen, reducedMotion]);

  if (hasSeenSplash) return null;

  return (
    <div
      role="status"
      aria-label="Loading Home Bites"
      className="fixed inset-0 z-[100] bg-[var(--bg-canvas)] flex flex-col items-center justify-center p-6 text-center"
    >
      <div className="relative mb-6">
        <div className="w-20 h-20 rounded-3xl bg-[var(--brand-primary)] text-[var(--brand-primary-ink)] flex items-center justify-center shadow-[var(--shadow-glow)] animate-bounce">
          <ChefHat className="h-10 w-10" aria-hidden="true" />
        </div>
      </div>
      <h1 className="font-display text-3xl font-bold text-[var(--text-primary)] mb-1">
        Home Bites
      </h1>
      <p className="text-sm text-[var(--text-secondary)] mb-6">
        Warm &amp; Homely Feels — Freshly Prepared Daily
      </p>
      <Button variant="secondary" size="sm" onClick={markSplashSeen}>
        Continue
      </Button>
    </div>
  );
}

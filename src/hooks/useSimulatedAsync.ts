import { useEffect, useState } from 'react';

export function useSimulatedAsync(delayMs = 260, key = 'default'): boolean {
  const [resolvedKey, setResolvedKey] = useState<string | null>(delayMs <= 0 ? key : null);

  useEffect(() => {
    if (delayMs <= 0) return;
    const timer = window.setTimeout(() => {
      setResolvedKey(key);
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [delayMs, key]);

  return delayMs > 0 && resolvedKey !== key;
}

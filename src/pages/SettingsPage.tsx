import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Accessibility,
  Bell,
  Download,
  LogOut,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAppStore } from '../store/useAppStore';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';

export default function SettingsPage() {
  useDocumentTitle('Settings & Accessibility');
  const navigate = useNavigate();

  const user = useAppStore((s) => s.user);
  const preferences = useAppStore((s) => s.preferences);
  const updatePreferences = useAppStore((s) => s.updatePreferences);
  const signOut = useAppStore((s) => s.signOut);
  const signInDemo = useAppStore((s) => s.signInDemo);
  const resetAllDemoData = useAppStore((s) => s.resetAllDemoData);
  const pushToast = useAppStore((s) => s.pushToast);

  const [signOutModalOpen, setSignOutModalOpen] = useState(false);

  const handleExportJson = () => {
    const raw = localStorage.getItem('home-bites-state-v1') ?? '{}';
    const blob = new Blob([raw], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'home-bites-demo-data.json';
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ title: 'Demo data exported', variant: 'success' });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <p className="text-xs font-bold micro-tag text-[var(--brand-primary)] m-0">
          Personalization &amp; Inclusion
        </p>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)] m-0">
          Profile, Settings &amp; Accessibility
        </h1>
      </div>

      {/* Account Card */}
      <section className="rounded-[var(--radius-card)] glass-surface p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="w-14 h-14 rounded-2xl bg-[var(--brand-primary)] text-[var(--brand-primary-ink)] flex items-center justify-center shrink-0">
            <User className="h-7 w-7" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-xl font-display font-bold text-[var(--text-primary)] m-0">
              {user ? user.name : 'Not Signed In'}
            </h2>
            <p className="text-xs text-[var(--text-secondary)] m-0">
              {user
                ? `${user.email} · ${user.isGuest ? 'Guest Session' : 'Verified Member'}`
                : 'Sign in with 1-Click Demo or create a local profile'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {user ? (
            <Button
              variant="danger"
              size="sm"
              leftIcon={<LogOut className="h-4 w-4" />}
              onClick={() => setSignOutModalOpen(true)}
            >
              Sign Out
            </Button>
          ) : (
            <>
              <Button variant="primary" size="sm" onClick={signInDemo}>
                1-Click Demo Sign In
              </Button>
              <Button variant="secondary" size="sm" onClick={() => navigate('/auth')}>
                Auth Screen
              </Button>
            </>
          )}
        </div>
      </section>

      {/* Appearance & Theme */}
      <section className="rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-6 space-y-5">
        <h2 className="text-lg font-display font-bold text-[var(--text-primary)] m-0 flex items-center gap-2">
          {preferences.theme === 'dark' ? <Moon className="h-5 w-5 text-[var(--brand-primary)]" /> : <Sun className="h-5 w-5 text-[var(--brand-primary)]" />}
          Appearance Mode
        </h2>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            aria-pressed={preferences.theme === 'dark'}
            onClick={() => updatePreferences({ theme: 'dark' })}
            className={`p-4 rounded-[var(--radius-control)] border text-left cursor-pointer ${
              preferences.theme === 'dark'
                ? 'bg-[var(--bg-subtle)] border-[var(--brand-primary)]'
                : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)]'
            }`}
          >
            <p className="font-bold text-sm text-[var(--text-primary)] m-0">Signature Dark</p>
            <p className="text-xs text-[var(--text-secondary)] m-0">Roasted espresso &amp; saffron</p>
          </button>

          <button
            type="button"
            aria-pressed={preferences.theme === 'light'}
            onClick={() => updatePreferences({ theme: 'light' })}
            className={`p-4 rounded-[var(--radius-control)] border text-left cursor-pointer ${
              preferences.theme === 'light'
                ? 'bg-[var(--bg-subtle)] border-[var(--brand-primary)]'
                : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)]'
            }`}
          >
            <p className="font-bold text-sm text-[var(--text-primary)] m-0">Warm Daylight</p>
            <p className="text-xs text-[var(--text-secondary)] m-0">Parchment cream &amp; charcoal</p>
          </button>
        </div>
      </section>

      {/* Accessibility Center */}
      <section className="rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-6 space-y-5">
        <h2 className="text-lg font-display font-bold text-[var(--text-primary)] m-0 flex items-center gap-2">
          <Accessibility className="h-5 w-5 text-[var(--brand-primary)]" />
          Accessibility Controls (WCAG 2.2)
        </h2>

        <div className="space-y-2">
          <p className="text-sm font-semibold text-[var(--text-primary)] m-0">Font Size Scale</p>
          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                { id: 'default', label: 'Default (100%)' },
                { id: 'large', label: 'Large (112%)' },
                { id: 'xl', label: 'Extra Large (125%)' },
              ] as const
            ).map((scale) => (
              <button
                key={scale.id}
                type="button"
                aria-pressed={preferences.fontScale === scale.id}
                onClick={() => updatePreferences({ fontScale: scale.id })}
                className={`min-h-[44px] px-3 rounded-[var(--radius-control)] border text-xs font-semibold cursor-pointer ${
                  preferences.fontScale === scale.id
                    ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-ink)] border-[var(--brand-primary)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                }`}
              >
                {scale.label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {[
            {
              key: 'reducedMotion' as const,
              title: 'Reduced Motion',
              desc: 'Disables 3D canvas rotation, GSAP scroll triggers, and card tilt animations.',
              checked: preferences.reducedMotion,
            },
            {
              key: 'highContrast' as const,
              title: 'High Contrast Borders & Text',
              desc: 'Boosts borders and secondary text contrast for bright environments.',
              checked: preferences.highContrast,
            },
            {
              key: 'enhancedFocus' as const,
              title: 'Enhanced Keyboard Focus Ring',
              desc: 'Thickens focus outlines to 3.5px for effortless Tab navigation.',
              checked: preferences.enhancedFocus,
            },
          ].map((toggle) => (
            <label
              key={toggle.key}
              className="py-3.5 flex items-center justify-between gap-4 cursor-pointer"
            >
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)] m-0">
                  {toggle.title}
                </p>
                <p className="text-xs text-[var(--text-secondary)] m-0">{toggle.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={toggle.checked}
                onChange={(e) => updatePreferences({ [toggle.key]: e.target.checked })}
                className="w-5 h-5 rounded shrink-0"
              />
            </label>
          ))}
        </div>
      </section>

      {/* Dietary & App Preferences */}
      <section className="rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-6 space-y-4">
        <h2 className="text-lg font-display font-bold text-[var(--text-primary)] m-0 flex items-center gap-2">
          <Bell className="h-5 w-5 text-[var(--brand-primary)]" />
          Dietary &amp; Notification Preferences
        </h2>

        <div className="divide-y divide-[var(--border-subtle)]">
          <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)] m-0">
                Pure Veg-Only Mode
              </p>
              <p className="text-xs text-[var(--text-secondary)] m-0">
                Hide all non-vegetarian dishes across Landing and Menu discovery.
              </p>
            </div>
            <input
              type="checkbox"
              checked={preferences.vegOnlyMode}
              onChange={(e) => updatePreferences({ vegOnlyMode: e.target.checked })}
              className="w-5 h-5 rounded"
            />
          </label>

          <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)] m-0">
                Order Status Notifications
              </p>
              <p className="text-xs text-[var(--text-secondary)] m-0">
                Show visual toast confirmations when items or orders update.
              </p>
            </div>
            <input
              type="checkbox"
              checked={preferences.notificationsEnabled}
              onChange={(e) => updatePreferences({ notificationsEnabled: e.target.checked })}
              className="w-5 h-5 rounded"
            />
          </label>
        </div>
      </section>

      {/* Local Data Management */}
      <section className="rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-[var(--text-primary)] m-0 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[var(--veg-fg)]" />
            Local Browser Storage (Zero Backend)
          </h2>
          <p className="text-xs text-[var(--text-secondary)] m-0">
            Export your saved addresses, orders, and preferences or restore defaults.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Download className="h-4 w-4" />}
            onClick={handleExportJson}
          >
            Export JSON
          </Button>
          <Button
            variant="danger"
            size="sm"
            leftIcon={<RotateCcw className="h-4 w-4" />}
            onClick={resetAllDemoData}
          >
            Reset Demo Data
          </Button>
        </div>
      </section>

      <Modal
        isOpen={signOutModalOpen}
        onClose={() => setSignOutModalOpen(false)}
        title="Sign Out of Home Bites?"
      >
        <p className="text-sm text-[var(--text-secondary)] mb-5">
          Your order history and accessibility settings stay saved locally in your browser.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setSignOutModalOpen(false)}>
            Stay Signed In
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              signOut();
              setSignOutModalOpen(false);
              navigate('/');
            }}
          >
            Confirm Sign Out
          </Button>
        </div>
      </Modal>
    </div>
  );
}

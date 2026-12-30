import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, ChefHat, Lock, Mail, Phone, Sparkles, User } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAppStore } from '../store/useAppStore';
import { Button } from '../components/ui/Button';
import { InputField } from '../components/ui/InputField';
import { Modal } from '../components/ui/Modal';

export default function AuthPage() {
  useDocumentTitle('Sign In or Sign Up');
  const navigate = useNavigate();
  const signInUser = useAppStore((s) => s.signInUser);
  const signInDemo = useAppStore((s) => s.signInDemo);
  const continueAsGuest = useAppStore((s) => s.continueAsGuest);
  const pushToast = useAppStore((s) => s.pushToast);

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const validate = () => {
    const next: Record<string, string> = {};
    if (mode === 'signup' && name.trim().length < 2) {
      next.name = 'Please enter your full name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter an email address in the format you@example.com.';
    }
    if (mode === 'signup' && !/^[6-9]\d{9}$/.test(phone.trim())) {
      next.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (password.length < 6) {
      next.password = 'Password must be at least 6 characters long.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    window.setTimeout(() => {
      signInUser({
        name: mode === 'signup' ? name.trim() : email.split('@')[0],
        email: email.trim(),
        phone: phone.trim() || '9876543210',
        isGuest: false,
        rememberMe,
      });
      setIsSubmitting(false);
      navigate('/menu');
    }, 450);
  };

  const handleDemoLogin = () => {
    signInDemo();
    navigate('/menu');
  };

  const handleGoogleSim = () => {
    signInUser({
      name: 'Raghul Raja',
      email: 'raghul.google@homebites.in',
      phone: '9876543210',
      isGuest: false,
      rememberMe: true,
    });
    navigate('/menu');
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-10 sm:py-14">
      <div className="rounded-[var(--radius-outer)] glass-surface p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[var(--brand-primary)] text-[var(--brand-primary-ink)] flex items-center justify-center mx-auto shadow-[var(--shadow-glow)]">
            <ChefHat className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)] m-0">
            {mode === 'signin' ? 'Welcome Back to Home Bites' : 'Join Home Bites Kitchens'}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] m-0">
            Simulated client-side authentication — zero backend needed.
          </p>
        </div>

        {/* Mode Switcher Tabs */}
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="grid grid-cols-2 p-1 rounded-[var(--radius-control)] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
        >
          {(['signin', 'signup'] as const).map((tab) => {
            const active = mode === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setMode(tab);
                  setErrors({});
                }}
                className={`relative py-2.5 text-sm font-semibold rounded-[calc(var(--radius-control)-2px)] cursor-pointer transition-colors ${
                  active ? 'text-[var(--brand-primary-ink)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="auth-tab-pill"
                    className="absolute inset-0 rounded-[calc(var(--radius-control)-2px)] bg-[var(--brand-primary)]"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{tab === 'signin' ? 'Sign In' : 'Sign Up'}</span>
              </button>
            );
          })}
        </div>

        {/* 1-Click Demo Login */}
        <div className="rounded-[var(--radius-inner)] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-3.5 flex items-center justify-between gap-3">
          <div className="text-xs">
            <p className="font-bold text-[var(--text-primary)] m-0 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
              Instant Demo Access
            </p>
            <p className="text-[var(--text-muted)] m-0">Sign in immediately as Raghul Raja</p>
          </div>
          <Button variant="primary" size="sm" onClick={handleDemoLogin}>
            1-Click Demo
          </Button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {mode === 'signup' && (
            <>
              <InputField
                label="Full Name"
                name="name"
                autoComplete="name"
                required
                placeholder="e.g. Ananya Krishnan"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                }}
                error={errors.name}
                leftIcon={<User className="h-4 w-4" />}
              />
              <InputField
                label="Phone Number"
                name="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                hint="10-digit Indian mobile number for delivery updates"
                required
                placeholder="9876543210"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                }}
                error={errors.phone}
                leftIcon={<Phone className="h-4 w-4" />}
              />
            </>
          )}

          <InputField
            label="Email Address"
            name="email"
            type="email"
            autoComplete={mode === 'signin' ? 'username' : 'email'}
            hint="Format: you@example.com"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
            }}
            error={errors.email}
            leftIcon={<Mail className="h-4 w-4" />}
          />

          <InputField
            label="Password"
            name="password"
            type="password"
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            hint="Minimum 6 characters"
            required
            placeholder="Enter your password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
            }}
            error={errors.password}
            leftIcon={<Lock className="h-4 w-4" />}
          />

          <div className="flex items-center justify-between text-xs pt-1">
            <label className="inline-flex items-center gap-2 cursor-pointer text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded"
              />
              <span>Remember Me</span>
            </label>
            <button
              type="button"
              onClick={() => {
                setResetSent(false);
                setResetEmail(email);
                setResetOpen(true);
              }}
              className="text-[var(--brand-primary)] font-semibold hover:underline cursor-pointer"
            >
              Forgot Password?
            </button>
          </div>

          <Button type="submit" variant="primary" fullWidth isLoading={isSubmitting} loadingText="Signing in...">
            {mode === 'signin' ? 'Sign In to Kitchen' : 'Create Account'}
          </Button>
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-[var(--border-subtle)]" />
          <span className="px-3 text-xs font-semibold text-[var(--text-muted)] uppercase">or</span>
          <div className="flex-grow border-t border-[var(--border-subtle)]" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Button variant="secondary" onClick={handleGoogleSim}>
            Continue with Google
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              continueAsGuest();
              navigate('/menu');
            }}
          >
            Continue as Guest
          </Button>
        </div>
      </div>

      <Modal isOpen={resetOpen} onClose={() => setResetOpen(false)} title="Reset Password (Demo)">
        {resetSent ? (
          <div className="space-y-4 text-center py-2">
            <CheckCircle2 className="h-10 w-10 text-[var(--veg-fg)] mx-auto" />
            <p className="text-sm text-[var(--text-secondary)] m-0">
              A simulated reset link was prepared for <strong>{resetEmail || 'your email'}</strong>. Since this is a frontend-only demo, you can use <strong>1-Click Demo</strong> anytime!
            </p>
            <Button variant="primary" fullWidth onClick={() => setResetOpen(false)}>
              Back to Sign In
            </Button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setResetSent(true);
              pushToast({ title: 'Reset instructions simulated', variant: 'info' });
            }}
            className="space-y-4"
          >
            <InputField
              label="Account Email"
              type="email"
              required
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="you@example.com"
            />
            <Button type="submit" variant="primary" fullWidth>
              Send Simulated Reset Link
            </Button>
          </form>
        )}
      </Modal>
    </div>
  );
}

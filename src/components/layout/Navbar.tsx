import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChefHat,
  Heart,
  MapPin,
  Moon,
  Search,
  Settings,
  ShoppingBag,
  Sun,
  User,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { Modal } from '../ui/Modal';

const LOCATIONS = [
  'Indiranagar, Bengaluru',
  'Koramangala, Bengaluru',
  'Jayanagar, Bengaluru',
  'HSR Layout, Bengaluru',
  'Whitefield, Bengaluru',
];

export function Navbar() {
  const navigate = useNavigate();
  const user = useAppStore((s) => s.user);
  const cart = useAppStore((s) => s.cart);
  const setCartDrawerOpen = useAppStore((s) => s.setCartDrawerOpen);
  const favoriteDishIds = useAppStore((s) => s.favoriteDishIds);
  const preferences = useAppStore((s) => s.preferences);
  const updatePreferences = useAppStore((s) => s.updatePreferences);

  const [isLocationOpen, setIsLocationOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const totalItems = cart.reduce((sum, i) => sum + i.quantity, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;
      if (e.key === '/' && !isTyping) {
        e.preventDefault();
        navigate('/menu?focus=search');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate]);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-[var(--radius-control)] text-sm font-semibold transition-colors ${
      isActive
        ? 'text-[var(--brand-primary)] bg-[var(--bg-subtle)]'
        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]/60'
    }`;

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-200 ${
          scrolled ? 'glass-surface-heavy py-2.5' : 'bg-[var(--bg-canvas)]/80 backdrop-blur-md py-3.5 border-b border-[var(--border-subtle)]/40'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-3">
          {/* Brand & Location */}
          <div className="flex items-center gap-3 sm:gap-5 min-w-0">
            <Link
              to="/"
              className="flex items-center gap-2.5 min-w-0 group"
              aria-label="Home Bites Home"
            >
              <span className="w-10 h-10 rounded-[var(--radius-control)] bg-[var(--brand-primary)] text-[var(--brand-primary-ink)] flex items-center justify-center shrink-0 shadow-[var(--shadow-glow)] group-hover:scale-105 transition-transform">
                <ChefHat className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="flex flex-col min-w-0">
                <span className="font-display font-bold text-base sm:text-lg leading-none text-[var(--text-primary)] truncate">
                  Home Bites
                </span>
                <span className="hidden sm:block text-[10px] font-semibold micro-tag text-[var(--brand-primary)] truncate">
                  Homemade Kitchens
                </span>
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setIsLocationOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer max-w-[200px] truncate"
            >
              <MapPin className="h-3.5 w-3.5 text-[var(--brand-primary)] shrink-0" aria-hidden="true" />
              <span className="truncate">{preferences.selectedLocation}</span>
            </button>
          </div>

          {/* Desktop Navigation */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/menu" className={navLinkClass}>
              Menu
            </NavLink>
            <NavLink to="/chefs" className={navLinkClass}>
              Home Chefs
            </NavLink>
            <NavLink to="/meal-plans" className={navLinkClass}>
              Meal Plans
            </NavLink>
            <NavLink to="/orders" className={navLinkClass}>
              Orders
            </NavLink>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => navigate('/menu?focus=search')}
              aria-label="Search homemade dishes (Shortcut: slash)"
              className="min-h-[42px] px-3 rounded-[var(--radius-control)] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-2 text-xs font-medium cursor-pointer"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span className="hidden md:inline">Search</span>
              <kbd className="hidden xl:inline px-1.5 py-0.5 text-[10px] rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                /
              </kbd>
            </button>

            <button
              type="button"
              onClick={() =>
                updatePreferences({
                  theme: preferences.theme === 'dark' ? 'light' : 'dark',
                })
              }
              aria-label={`Switch to ${preferences.theme === 'dark' ? 'Warm Light' : 'Signature Dark'} mode`}
              className="min-h-[42px] min-w-[42px] rounded-[var(--radius-control)] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-primary)] inline-flex items-center justify-center cursor-pointer"
            >
              {preferences.theme === 'dark' ? (
                <Sun className="h-4 w-4 text-[var(--brand-primary)]" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <Link
              to="/favorites"
              aria-label={`Favorites (${favoriteDishIds.length})`}
              className="hidden sm:inline-flex relative min-h-[42px] min-w-[42px] rounded-[var(--radius-control)] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-primary)] items-center justify-center"
            >
              <Heart className="h-4 w-4" />
              {favoriteDishIds.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--nonveg-fg)] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {favoriteDishIds.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label={`Open cart (${totalItems} items)`}
              className="relative min-h-[42px] px-3.5 rounded-[var(--radius-control)] bg-[var(--brand-primary)] text-[var(--brand-primary-ink)] font-bold text-sm inline-flex items-center gap-2 shadow-[var(--shadow-glow)] hover:bg-[var(--brand-primary-hover)] cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span className="tabular-nums">{totalItems}</span>
            </button>

            <Link
              to="/settings"
              aria-label="Settings and Accessibility"
              className="hidden md:inline-flex min-h-[42px] min-w-[42px] rounded-[var(--radius-control)] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-primary)] items-center justify-center"
            >
              <Settings className="h-4 w-4" />
            </Link>

            <Link
              to={user ? '/settings' : '/auth'}
              aria-label={user ? `Account: ${user.name}` : 'Sign In or Sign Up'}
              className="hidden sm:inline-flex min-h-[42px] px-3 rounded-[var(--radius-control)] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs font-semibold text-[var(--text-primary)] items-center gap-1.5"
            >
              <User className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
              <span className="max-w-[90px] truncate">{user ? user.name.split(' ')[0] : 'Sign In'}</span>
            </Link>
          </div>
        </div>
      </header>

      <Modal
        isOpen={isLocationOpen}
        onClose={() => setIsLocationOpen(false)}
        title="Choose Delivery Neighborhood"
      >
        <p className="text-sm text-[var(--text-secondary)] mb-4">
          We pair you with FSSAI-verified home kitchens cooking fresh meals within 5 km.
        </p>
        <div className="flex flex-col gap-2">
          {LOCATIONS.map((loc) => {
            const active = preferences.selectedLocation === loc;
            return (
              <button
                key={loc}
                type="button"
                onClick={() => {
                  updatePreferences({ selectedLocation: loc });
                  setIsLocationOpen(false);
                }}
                className={`w-full text-left px-4 py-3.5 rounded-[var(--radius-control)] border flex items-center justify-between cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--bg-subtle)] border-[var(--brand-primary)] text-[var(--text-primary)] font-semibold'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                  {loc}
                </span>
                {active && (
                  <span className="text-xs font-bold text-[var(--brand-primary)]">Active</span>
                )}
              </button>
            );
          })}
        </div>
      </Modal>
    </>
  );
}

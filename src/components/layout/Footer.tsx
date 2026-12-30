import { Link } from 'react-router-dom';
import { ChefHat, ShieldCheck, Sparkles } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-20 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 pb-24 lg:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-[var(--radius-control)] bg-[var(--brand-primary)] text-[var(--brand-primary-ink)] flex items-center justify-center">
              <ChefHat className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-display font-bold text-lg text-[var(--text-primary)]">
              Home Bites
            </span>
          </div>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed m-0">
            Connecting verified home chefs with food lovers seeking authentic, preservative-free daily homemade meals.
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--veg-fg)] m-0">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            100% FSSAI Verified Home Kitchens
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase micro-tag text-[var(--text-primary)] mb-3">
            Explore
          </h3>
          <ul className="space-y-2 list-none p-0 m-0 text-sm">
            <li><Link to="/menu" className="text-[var(--text-secondary)] hover:text-[var(--brand-primary)]">Today&apos;s Kitchen Menu</Link></li>
            <li><Link to="/chefs" className="text-[var(--text-secondary)] hover:text-[var(--brand-primary)]">Verified Home Chefs</Link></li>
            <li><Link to="/meal-plans" className="text-[var(--text-secondary)] hover:text-[var(--brand-primary)]">Weekly &amp; Monthly Tiffins</Link></li>
            <li><Link to="/favorites" className="text-[var(--text-secondary)] hover:text-[var(--brand-primary)]">Saved Favorites</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase micro-tag text-[var(--text-primary)] mb-3">
            Orders &amp; Care
          </h3>
          <ul className="space-y-2 list-none p-0 m-0 text-sm">
            <li><Link to="/cart" className="text-[var(--text-secondary)] hover:text-[var(--brand-primary)]">Meal Bag &amp; Coupons</Link></li>
            <li><Link to="/orders" className="text-[var(--text-secondary)] hover:text-[var(--brand-primary)]">Order History &amp; Reorder</Link></li>
            <li><Link to="/settings" className="text-[var(--text-secondary)] hover:text-[var(--brand-primary)]">Accessibility &amp; Theme</Link></li>
            <li><Link to="/auth" className="text-[var(--text-secondary)] hover:text-[var(--brand-primary)]">Sign In / Demo Account</Link></li>
          </ul>
        </div>

        <div className="rounded-[var(--radius-card)] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-4 space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--brand-primary)] micro-tag">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Demo Promo Codes</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] m-0 leading-relaxed">
            Use <strong className="text-[var(--text-primary)]">HOME20</strong> for 20% off, <strong className="text-[var(--text-primary)]">FREEDEL</strong> for free delivery, or <strong className="text-[var(--text-primary)]">FIRSTBITE</strong> for ₹75 off.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 border-t border-[var(--border-subtle)]/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
        <p className="m-0">© 2026 Home Bites. Warm &amp; Homely Feels — Frontend Demo Edition.</p>
        <p className="m-0">All state stored locally in your browser · Zero backend required.</p>
      </div>
    </footer>
  );
}

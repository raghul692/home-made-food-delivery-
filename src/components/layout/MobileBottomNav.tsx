import { NavLink } from 'react-router-dom';
import { CalendarDays, Home, ShoppingBag, User, Utensils } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

export function MobileBottomNav() {
  const cart = useAppStore((s) => s.cart);
  const setCartDrawerOpen = useAppStore((s) => s.setCartDrawerOpen);
  const totalItems = cart.reduce((sum, i) => sum + i.quantity, 0);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex flex-col items-center justify-center gap-1 min-h-[48px] min-w-[48px] rounded-[var(--radius-control)] px-2 text-[11px] font-semibold transition-colors ${
      isActive ? 'text-[var(--brand-primary)]' : 'text-[var(--text-secondary)]'
    }`;

  return (
    <nav
      aria-label="Mobile Navigation"
      className="lg:hidden fixed bottom-3 left-3 right-3 z-40 rounded-[var(--radius-outer)] glass-surface-heavy px-2 py-1.5 flex items-center justify-around shadow-2xl"
    >
      <NavLink to="/" end className={linkClass}>
        <Home className="h-5 w-5" aria-hidden="true" />
        <span>Home</span>
      </NavLink>
      <NavLink to="/menu" className={linkClass}>
        <Utensils className="h-5 w-5" aria-hidden="true" />
        <span>Menu</span>
      </NavLink>
      <NavLink to="/meal-plans" className={linkClass}>
        <CalendarDays className="h-5 w-5" aria-hidden="true" />
        <span>Plans</span>
      </NavLink>
      <button
        type="button"
        onClick={() => setCartDrawerOpen(true)}
        className="relative flex flex-col items-center justify-center gap-1 min-h-[48px] min-w-[48px] rounded-[var(--radius-control)] px-2 text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--brand-primary)] cursor-pointer"
        aria-label={`Open Bag (${totalItems} items)`}
      >
        <ShoppingBag className="h-5 w-5" aria-hidden="true" />
        <span>Bag</span>
        {totalItems > 0 && (
          <span className="absolute top-1 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[var(--brand-primary)] text-[var(--brand-primary-ink)] text-[10px] font-bold flex items-center justify-center tabular-nums">
            {totalItems}
          </span>
        )}
      </button>
      <NavLink to="/settings" className={linkClass}>
        <User className="h-5 w-5" aria-hidden="true" />
        <span>Account</span>
      </NavLink>
    </nav>
  );
}

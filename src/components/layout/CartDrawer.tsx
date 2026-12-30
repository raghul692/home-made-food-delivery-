import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { computeCartTotals, useAppStore } from '../../store/useAppStore';
import { Button } from '../ui/Button';
import { DietaryBadge } from '../ui/DietaryBadge';
import { EmptyState } from '../ui/EmptyState';

export function CartDrawer() {
  const navigate = useNavigate();
  const isOpen = useAppStore((s) => s.isCartDrawerOpen);
  const setCartDrawerOpen = useAppStore((s) => s.setCartDrawerOpen);
  const cart = useAppStore((s) => s.cart);
  const appliedCoupon = useAppStore((s) => s.appliedCoupon);
  const updateCartQty = useAppStore((s) => s.updateCartQty);
  const removeFromCart = useAppStore((s) => s.removeFromCart);
  const applyCoupon = useAppStore((s) => s.applyCoupon);
  const removeCoupon = useAppStore((s) => s.removeCoupon);

  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{ valid: boolean; text: string } | null>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  const totals = computeCartTotals(cart, appliedCoupon);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setCartDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    const t = window.setTimeout(() => drawerRef.current?.focus(), 10);

    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, setCartDrawerOpen]);

  if (!isOpen) return null;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(promoInput);
    setPromoFeedback({ valid: res.valid, text: res.message });
    if (res.valid) setPromoInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Your Meal Bag"
      onClick={(e) => {
        if (e.target === e.currentTarget) setCartDrawerOpen(false);
      }}
    >
      <div
        ref={drawerRef}
        tabIndex={-1}
        className="w-full max-w-md h-full glass-surface-heavy border-l border-[var(--glass-border)] flex flex-col outline-none"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[var(--brand-primary)]" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[var(--text-primary)] m-0">
              Your Meal Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label="Close meal bag"
            className="min-h-[40px] min-w-[40px] rounded-full inline-flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
          {cart.length === 0 ? (
            <EmptyState
              icon={<ShoppingBag className="h-7 w-7" />}
              title="Your bag is waiting for warm meals"
              description="Explore today's verified home kitchens or customize a weekly tiffin plan."
              actionLabel="Browse Today's Menu"
              onAction={() => {
                setCartDrawerOpen(false);
                navigate('/menu');
              }}
            />
          ) : (
            <>
              {totals.subtotal < totals.freeDeliveryThreshold && (
                <div className="rounded-[var(--radius-inner)] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-3 text-xs text-[var(--text-secondary)]">
                  Add <strong className="text-[var(--brand-primary)] tabular-nums">₹{totals.freeDeliveryThreshold - totals.subtotal}</strong> more for free doorstep delivery, or use code <strong className="text-[var(--text-primary)]">FREEDEL</strong>.
                </div>
              )}

              <ul className="flex flex-col gap-3 list-none p-0 m-0">
                {cart.map((item) => (
                  <li
                    key={item.cartItemId}
                    className="rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3.5 flex gap-3"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-16 h-16 rounded-[var(--radius-inner)] object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[var(--text-primary)] truncate m-0">
                          {item.title}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartItemId)}
                          aria-label={`Remove ${item.title}`}
                          className="text-[var(--text-muted)] hover:text-[var(--nonveg-fg)] p-1 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <DietaryBadge dietary={item.dietary} compact />
                        <span className="text-xs text-[var(--text-muted)] truncate">
                          {item.subtitle}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-1.5">
                        <span className="text-sm font-bold tabular-nums text-[var(--text-primary)]">
                          ₹{item.unitPrice * item.quantity}
                        </span>
                        <div className="inline-flex items-center rounded-[var(--radius-control)] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.cartItemId, -1)}
                            aria-label={`Decrease quantity for ${item.title}`}
                            className="min-h-[34px] min-w-[32px] inline-flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="px-2 text-xs font-bold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.cartItemId, 1)}
                            aria-label={`Increase quantity for ${item.title}`}
                            className="min-h-[34px] min-w-[32px] inline-flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Promo Code */}
              <form onSubmit={handleApplyPromo} className="flex flex-col gap-2 pt-2">
                <label htmlFor="drawer-promo" className="text-xs font-semibold text-[var(--text-secondary)]">
                  Promo Code (Try <span className="text-[var(--brand-primary)]">HOME20</span> or <span className="text-[var(--brand-primary)]">FREEDEL</span>)
                </label>
                <div className="flex gap-2">
                  <input
                    id="drawer-promo"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Enter coupon code"
                    className="hb-input flex-1 !min-h-[42px] text-sm uppercase"
                  />
                  <Button type="submit" variant="secondary" size="sm">
                    Apply
                  </Button>
                </div>
                {appliedCoupon && (
                  <div className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-[var(--veg-bg)] text-[var(--veg-fg)] border border-[var(--veg-border)]">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                      {appliedCoupon} active
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="underline cursor-pointer font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                )}
                {promoFeedback && !promoFeedback.valid && (
                  <p className="text-xs text-[var(--nonveg-fg)] m-0" role="status">
                    {promoFeedback.text}
                  </p>
                )}
              </form>
            </>
          )}
        </div>

        {/* Summary Footer */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex flex-col gap-3">
            <div className="space-y-1.5 text-sm tabular-nums">
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>Subtotal</span>
                <span>₹{totals.subtotal}</span>
              </div>
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>Packaging &amp; Delivery</span>
                <span>₹{totals.packagingFee + totals.deliveryFee}</span>
              </div>
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>GST (5%)</span>
                <span>₹{totals.gstAmount}</span>
              </div>
              {totals.discountAmount > 0 && (
                <div className="flex justify-between text-[var(--veg-fg)] font-semibold">
                  <span>Promo Discount</span>
                  <span>-₹{totals.discountAmount}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-[var(--text-primary)] pt-2 border-t border-[var(--border-subtle)]">
                <span>Grand Total</span>
                <span>₹{totals.total}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Button
                variant="secondary"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/cart');
                }}
              >
                View Bag
              </Button>
              <Button
                variant="primary"
                rightIcon={<ArrowRight className="h-4 w-4" />}
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/checkout/delivery');
                }}
              >
                Checkout
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

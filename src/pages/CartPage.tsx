import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { COUPONS } from '../data/coupons';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { computeCartTotals, useAppStore } from '../store/useAppStore';
import { Button } from '../components/ui/Button';
import { DietaryBadge } from '../components/ui/DietaryBadge';
import { EmptyState } from '../components/ui/EmptyState';

export default function CartPage() {
  useDocumentTitle('Manage Your Order');
  const navigate = useNavigate();

  const cart = useAppStore((s) => s.cart);
  const appliedCoupon = useAppStore((s) => s.appliedCoupon);
  const updateCartQty = useAppStore((s) => s.updateCartQty);
  const updateCartNote = useAppStore((s) => s.updateCartNote);
  const removeFromCart = useAppStore((s) => s.removeFromCart);
  const applyCoupon = useAppStore((s) => s.applyCoupon);
  const removeCoupon = useAppStore((s) => s.removeCoupon);

  const [promoCode, setPromoCode] = useState('');
  const [promoMsg, setPromoMsg] = useState<{ valid: boolean; text: string } | null>(null);

  const totals = computeCartTotals(cart, appliedCoupon);

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(promoCode);
    setPromoMsg({ valid: res.valid, text: res.message });
    if (res.valid) setPromoCode('');
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon={<ShoppingBag className="h-8 w-8" />}
          title="Your Home Bites bag is empty"
          description="Add freshly cooked homemade dishes or a weekly tiffin subscription to get started."
          actionLabel="Explore Today's Menu"
          onAction={() => navigate('/menu')}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold micro-tag text-[var(--brand-primary)] m-0">
            Step 1 of 3 · Review Bag
          </p>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)] m-0">
            Manage Your Order
          </h1>
        </div>
        <Link to="/menu" className="text-sm font-semibold text-[var(--brand-primary)] hover:underline">
          + Add More Homemade Dishes
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Items */}
        <div className="lg:col-span-7 space-y-4">
          {cart.map((item) => (
            <div
              key={item.cartItemId}
              className="rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4 sm:p-5 flex flex-col gap-3"
            >
              <div className="flex gap-4">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-[var(--radius-inner)] object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-base sm:text-lg font-semibold text-[var(--text-primary)] m-0">
                        {item.title}
                      </h2>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5 mb-0">
                        {item.subtitle} {item.spiceLevel ? `· ${item.spiceLevel}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.cartItemId)}
                      aria-label={`Remove ${item.title}`}
                      className="text-[var(--text-muted)] hover:text-[var(--nonveg-fg)] p-1.5 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
                    <DietaryBadge dietary={item.dietary} />

                    <div className="flex items-center gap-4">
                      <div className="inline-flex items-center rounded-[var(--radius-control)] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.cartItemId, -1)}
                          aria-label={`Decrease ${item.title}`}
                          className="min-h-[38px] min-w-[36px] inline-flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-3 text-sm font-bold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.cartItemId, 1)}
                          aria-label={`Increase ${item.title}`}
                          className="min-h-[38px] min-w-[36px] inline-flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="text-lg font-bold tabular-nums text-[var(--text-primary)]">
                        ₹{item.unitPrice * item.quantity}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--border-subtle)]/70">
                <label htmlFor={`note-${item.cartItemId}`} className="visually-hidden">
                  Cooking note for {item.title}
                </label>
                <input
                  id={`note-${item.cartItemId}`}
                  type="text"
                  value={item.cookingNote ?? ''}
                  onChange={(e) => updateCartNote(item.cartItemId, e.target.value)}
                  placeholder="Add cooking instruction for chef (optional)..."
                  className="hb-input !min-h-[40px] text-xs"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Right: Promo & Bill Details */}
        <aside className="lg:col-span-5 rounded-[var(--radius-outer)] glass-surface p-6 space-y-5 sticky top-24">
          <h2 className="text-xl font-display font-bold text-[var(--text-primary)] m-0">
            Order Details &amp; Offers
          </h2>

          <form onSubmit={handlePromoSubmit} className="space-y-2.5">
            <label htmlFor="cart-promo-input" className="text-xs font-semibold text-[var(--text-secondary)]">
              Apply Promo Code
            </label>
            <div className="flex gap-2">
              <input
                id="cart-promo-input"
                type="text"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="Enter HOME20, FREEDEL..."
                className="hb-input flex-1 !min-h-[44px] uppercase text-sm"
              />
              <Button type="submit" variant="secondary">
                Apply
              </Button>
            </div>
            {promoMsg && !promoMsg.valid && (
              <p className="text-xs text-[var(--nonveg-fg)] m-0" role="status">
                {promoMsg.text}
              </p>
            )}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {COUPONS.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => {
                    const res = applyCoupon(c.code);
                    setPromoMsg({ valid: res.valid, text: res.message });
                  }}
                  className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[var(--bg-subtle)] hover:border-[var(--brand-primary)] border border-[var(--border-subtle)] text-[var(--brand-primary)] cursor-pointer"
                >
                  Tap: {c.code}
                </button>
              ))}
            </div>
          </form>

          {appliedCoupon && (
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-[var(--radius-control)] bg-[var(--veg-bg)] text-[var(--veg-fg)] border border-[var(--veg-border)] text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <Tag className="h-4 w-4" aria-hidden="true" />
                Coupon {appliedCoupon} applied
              </span>
              <button type="button" onClick={removeCoupon} className="underline cursor-pointer">
                Remove
              </button>
            </div>
          )}

          <div className="space-y-2.5 text-sm tabular-nums border-y border-[var(--border-subtle)] py-4">
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>Item Subtotal</span>
              <span>₹{totals.subtotal}</span>
            </div>
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>Eco Packaging Fee</span>
              <span>₹{totals.packagingFee}</span>
            </div>
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>Doorstep Delivery Fee</span>
              <span>{totals.deliveryFee === 0 ? 'FREE' : `₹${totals.deliveryFee}`}</span>
            </div>
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>GST (5%)</span>
              <span>₹{totals.gstAmount}</span>
            </div>
            {totals.discountAmount > 0 && (
              <div className="flex justify-between text-[var(--veg-fg)] font-bold">
                <span>Promo Discount ({appliedCoupon})</span>
                <span>-₹{totals.discountAmount}</span>
              </div>
            )}
          </div>

          <div className="flex items-baseline justify-between tabular-nums">
            <span className="text-base font-bold text-[var(--text-primary)]">Grand Total</span>
            <span className="text-2xl font-display font-bold text-[var(--brand-primary)]">
              ₹{totals.total}
            </span>
          </div>

          <Button
            variant="primary"
            size="lg"
            fullWidth
            rightIcon={<ArrowRight className="h-4 w-4" />}
            onClick={() => navigate('/checkout/delivery')}
          >
            Proceed to Buy
          </Button>
        </aside>
      </div>
    </div>
  );
}

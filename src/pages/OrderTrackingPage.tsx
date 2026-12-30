import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Bike,
  CheckCircle2,
  ChefHat,
  Clock,
  FastForward,
  MapPin,
  PackageCheck,
  Printer,
  Receipt,
  Sparkles,
} from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { ORDER_STEPS, useAppStore } from '../store/useAppStore';
import type { OrderStatusStep } from '../types';
import { Button, LinkButton } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';

const STEP_META: {
  id: OrderStatusStep;
  label: string;
  desc: string;
  icon: typeof CheckCircle2;
}[] = [
  {
    id: 'confirmed',
    label: 'Order Confirmed',
    desc: 'Your order is locked in with the home chef kitchen.',
    icon: CheckCircle2,
  },
  {
    id: 'preparing',
    label: 'Home Chef Preparing',
    desc: 'Fresh spices tempered and cooked in small batches.',
    icon: ChefHat,
  },
  {
    id: 'packed',
    label: 'Hygienically Packed',
    desc: 'Tamper-sealed eco containers with allergen tags.',
    icon: PackageCheck,
  },
  {
    id: 'out-for-delivery',
    label: 'Out for Delivery',
    desc: 'Rider is en route from the neighborhood kitchen.',
    icon: Bike,
  },
  {
    id: 'delivered',
    label: 'Delivered Hot',
    desc: 'Enjoy your authentic homemade meal!',
    icon: Sparkles,
  },
];

export default function OrderTrackingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const orders = useAppStore((s) => s.orders);
  const advanceOrderStatus = useAppStore((s) => s.advanceOrderStatus);
  const order = orders.find((o) => o.id === id);

  useDocumentTitle(order ? `Track Order ${order.id}` : 'Order Tracking');
  const [receiptOpen, setReceiptOpen] = useState(false);
  const statusKey = order ? `${order.id}:${order.status}` : '';
  const [tickState, setTickState] = useState<{ key: string; elapsed: number }>({
    key: statusKey,
    elapsed: 0,
  });

  useEffect(() => {
    if (!order || order.status === 'delivered') return;
    const t = window.setInterval(() => {
      setTickState((prev) => ({
        key: statusKey,
        elapsed: prev.key === statusKey ? prev.elapsed + 1 : 1,
      }));
    }, 1000);
    return () => window.clearInterval(t);
  }, [order, statusKey]);

  const elapsedForCurrent = tickState.key === statusKey ? tickState.elapsed : 0;
  const secondsLeft = Math.max(0, (order?.etaMinutes ?? 0) * 60 - elapsedForCurrent);

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          title="Order not found"
          description="Check your order history or place a fresh homemade meal order."
          actionLabel="View Order History"
          onAction={() => navigate('/orders')}
        />
      </div>
    );
  }

  const currentIdx = ORDER_STEPS.indexOf(order.status);
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const progressPct = Math.round(((currentIdx + 1) / ORDER_STEPS.length) * 100);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Celebration Banner */}
      <div className="rounded-[var(--radius-outer)] glass-surface p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--veg-bg)] text-[var(--veg-fg)] border border-[var(--veg-border)] text-xs font-bold micro-tag">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            {order.status === 'delivered' ? 'Meal Delivered' : 'Hunger Away, Order Today!'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)] m-0">
            Thank You! Order <span className="tabular-nums text-[var(--brand-primary)]">{order.id}</span>
          </h1>
          <p className="text-sm text-[var(--text-secondary)] m-0">
            {order.chefNote}
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-2 shrink-0">
          {order.status === 'delivered' ? (
            <div className="text-lg font-bold text-[var(--veg-fg)]">Delivered Fresh</div>
          ) : (
            <div className="rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-5 py-3 text-center">
              <p className="text-[11px] uppercase micro-tag text-[var(--text-muted)] m-0">
                Estimated Arrival
              </p>
              <p className="text-2xl font-display font-bold tabular-nums text-[var(--brand-primary)] m-0 flex items-center justify-center gap-1.5">
                <Clock className="h-5 w-5" aria-hidden="true" />
                {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {order.status !== 'delivered' && (
              <Button
                variant="primary"
                size="sm"
                leftIcon={<FastForward className="h-4 w-4" />}
                onClick={() => advanceOrderStatus(order.id)}
              >
                Advance Status (Demo)
              </Button>
            )}
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Receipt className="h-4 w-4" />}
              onClick={() => setReceiptOpen(true)}
            >
              Order Receipt
            </Button>
          </div>
        </div>
      </div>

      {/* Live Route + Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-display font-bold text-[var(--text-primary)] m-0">
              Live Kitchen Tracker
            </h2>
            <span className="text-xs font-bold tabular-nums text-[var(--brand-primary)]">
              {progressPct}% Complete
            </span>
          </div>

          {/* Animated Progress Bar */}
          <div className="h-2.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
            <div
              className="h-full bg-[var(--brand-primary)] transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Step-by-Step Timeline */}
          <ol className="space-y-4 list-none p-0 m-0">
            {STEP_META.map((step, idx) => {
              const done = idx <= currentIdx;
              const isCurrent = idx === currentIdx;
              return (
                <li
                  key={step.id}
                  className={`flex items-start gap-3.5 p-3.5 rounded-[var(--radius-inner)] border transition-colors ${
                    isCurrent
                      ? 'bg-[var(--bg-subtle)] border-[var(--brand-primary)]'
                      : done
                        ? 'bg-[var(--bg-canvas)]/50 border-[var(--veg-border)]/60'
                        : 'bg-transparent border-[var(--border-subtle)]/50 opacity-60'
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                      done
                        ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-ink)]'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                    }`}
                  >
                    <step.icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[var(--text-primary)] m-0">
                      {step.label}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5 mb-0">
                      {step.desc}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Right: Simulated Route Map & Order Items */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-5 space-y-4">
            <h2 className="text-base font-semibold text-[var(--text-primary)] m-0">
              Neighborhood Delivery Route
            </h2>
            <div className="rounded-[var(--radius-inner)] bg-[var(--bg-subtle)] p-4 border border-[var(--border-subtle)]">
              <svg viewBox="0 0 320 120" className="w-full h-28" role="img" aria-label="Simulated delivery route from home kitchen to your address">
                <path
                  d="M 32 76 Q 112 22 178 64 T 284 40"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.25"
                  strokeWidth="4"
                  strokeDasharray="6 6"
                />
                <path
                  d="M 32 76 Q 112 22 178 64 T 284 40"
                  fill="none"
                  stroke="var(--brand-primary)"
                  strokeWidth="4"
                  strokeDasharray="320"
                  strokeDashoffset={320 - Math.round((progressPct / 100) * 320)}
                  style={{ transition: 'stroke-dashoffset 600ms ease' }}
                />
                <circle cx="32" cy="76" r="8" fill="var(--veg-fg)" />
                <text x="32" y="104" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--text-secondary)">Kitchen</text>
                <circle cx="284" cy="40" r="8" fill="var(--brand-primary)" />
                <text x="284" y="68" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--text-secondary)">You</text>
              </svg>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-[var(--text-secondary)]">
              <MapPin className="h-4 w-4 text-[var(--brand-primary)] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[var(--text-primary)] m-0">
                  {order.address.fullName} ({order.address.label})
                </p>
                <p className="m-0">
                  {order.address.street}, {order.address.city} - {order.address.pincode}
                </p>
                <p className="m-0 text-[var(--text-muted)]">{order.deliverySlot}</p>
              </div>
            </div>
          </div>

          <div className="rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-5 space-y-3">
            <h2 className="text-base font-semibold text-[var(--text-primary)] m-0">
              Items Ordered ({order.items.length})
            </h2>
            <ul className="space-y-2 list-none p-0 m-0 text-sm">
              {order.items.map((item) => (
                <li key={item.cartItemId} className="flex justify-between gap-2 tabular-nums">
                  <span className="text-[var(--text-secondary)] truncate">
                    {item.quantity}× {item.title}
                  </span>
                  <span className="font-semibold text-[var(--text-primary)] shrink-0">
                    ₹{item.unitPrice * item.quantity}
                  </span>
                </li>
              ))}
            </ul>
            <div className="pt-3 border-t border-[var(--border-subtle)] flex justify-between font-bold tabular-nums">
              <span>Total Paid ({order.paymentSummary})</span>
              <span className="text-[var(--brand-primary)]">₹{order.total}</span>
            </div>
            <div className="pt-2 flex gap-2">
              <LinkButton to="/orders" variant="secondary" size="sm" fullWidth className="flex-1">
                All Orders
              </LinkButton>
              <LinkButton to="/menu" variant="ghost" size="sm" fullWidth className="flex-1">
                Order Again
              </LinkButton>
            </div>
          </div>
        </div>
      </div>

      {/* Printable Receipt Modal */}
      <Modal isOpen={receiptOpen} onClose={() => setReceiptOpen(false)} title={`Receipt · ${order.id}`}>
        <div className="space-y-4 text-sm">
          <div className="flex justify-between text-xs text-[var(--text-muted)]">
            <span>Date: {new Date(order.createdAt).toLocaleString('en-IN')}</span>
            <span>Payment: {order.paymentSummary}</span>
          </div>
          <div className="border-y border-[var(--border-subtle)] py-3 space-y-2 tabular-nums">
            {order.items.map((it) => (
              <div key={it.cartItemId} className="flex justify-between">
                <span>
                  {it.quantity}× {it.title}
                </span>
                <span>₹{it.unitPrice * it.quantity}</span>
              </div>
            ))}
          </div>
          <div className="space-y-1 text-xs tabular-nums text-[var(--text-secondary)]">
            <div className="flex justify-between"><span>Subtotal</span><span>₹{order.subtotal}</span></div>
            <div className="flex justify-between"><span>Packaging</span><span>₹{order.packagingFee}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span>₹{order.deliveryFee}</span></div>
            <div className="flex justify-between"><span>GST (5%)</span><span>₹{order.gstAmount}</span></div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-[var(--veg-fg)]">
                <span>Discount ({order.couponCode})</span>
                <span>-₹{order.discountAmount}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold text-[var(--text-primary)] pt-2 border-t border-[var(--border-subtle)]">
              <span>Grand Total</span>
              <span>₹{order.total}</span>
            </div>
          </div>
          <Button
            variant="primary"
            fullWidth
            leftIcon={<Printer className="h-4 w-4" />}
            onClick={() => window.print()}
          >
            Print / Save PDF Receipt
          </Button>
        </div>
      </Modal>
    </div>
  );
}

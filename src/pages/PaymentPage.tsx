import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Banknote, CheckCircle2, CreditCard, Lock, QrCode, Smartphone } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { computeCartTotals, useAppStore } from '../store/useAppStore';
import { FlipPaymentCard3D } from '../components/three/FlipPaymentCard3D';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { InputField } from '../components/ui/InputField';

export default function PaymentPage() {
  useDocumentTitle('Payment');
  const navigate = useNavigate();

  const cart = useAppStore((s) => s.cart);
  const appliedCoupon = useAppStore((s) => s.appliedCoupon);
  const checkoutDraft = useAppStore((s) => s.checkoutDraft);
  const setCheckoutDraft = useAppStore((s) => s.setCheckoutDraft);
  const placeOrder = useAppStore((s) => s.placeOrder);
  const pushToast = useAppStore((s) => s.pushToast);

  const [upiTab, setUpiTab] = useState<'id' | 'qr'>('id');
  const [upiId, setUpiId] = useState('raghul@okaxis');

  const [cardNumber, setCardNumber] = useState('4532 8910 3341 9012');
  const [cardHolder, setCardHolder] = useState('RAGHUL RAJA');
  const [expiry, setExpiry] = useState('08/29');
  const [cvv, setCvv] = useState('');
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');

  const totals = computeCartTotals(cart, appliedCoupon);

  if (cart.length === 0 && !isProcessing) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          title="No active order to pay for"
          description="Add fresh homemade dishes to your bag before checking out."
          actionLabel="Explore Menu"
          onAction={() => navigate('/menu')}
        />
      </div>
    );
  }

  const formatCardNumber = (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 16);
    return clean.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiry = (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 4);
    if (clean.length >= 3) return `${clean.slice(0, 2)}/${clean.slice(2)}`;
    return clean;
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (checkoutDraft.paymentMethod === 'upi' && upiTab === 'id') {
      if (!/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(upiId.trim())) {
        nextErrors.upiId = 'Enter a valid UPI ID (e.g. name@okaxis or 9876543210@ybl).';
      }
    }

    if (checkoutDraft.paymentMethod === 'card') {
      if (cardNumber.replace(/\D/g, '').length < 16) {
        nextErrors.cardNumber = 'Enter a valid 16-digit card number.';
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry.trim())) {
        nextErrors.expiry = 'Enter a valid Expiry Date in MM/YY format.';
      }
      if (!/^\d{3,4}$/.test(cvv.trim())) {
        nextErrors.cvv = 'Enter a 3 or 4 digit security CVV.';
      }
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsProcessing(true);
    setProcessingStep('Encrypting checkout payload locally...');

    window.setTimeout(() => {
      setProcessingStep('Confirming slot with your Home Chef kitchen...');
    }, 600);

    window.setTimeout(() => {
      const summary =
        checkoutDraft.paymentMethod === 'upi'
          ? upiTab === 'qr'
            ? 'UPI QR Scan'
            : `UPI (${upiId.trim()})`
          : checkoutDraft.paymentMethod === 'card'
            ? `Card •••• ${cardNumber.replace(/\D/g, '').slice(-4)}`
            : 'Cash on Delivery';

      const order = placeOrder(summary);
      pushToast({
        title: `Order ${order.id} Confirmed!`,
        description: 'Your home chef has started preparing your fresh meal.',
        variant: 'success',
      });
      setIsProcessing(false);
      navigate(`/orders/${order.id}/track`);
    }, 1300);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <nav aria-label="Checkout progress" className="flex items-center gap-3 text-xs font-bold">
        <span className="text-[var(--veg-fg)]">1. Bag</span>
        <span className="text-[var(--text-muted)]">→</span>
        <span className="text-[var(--veg-fg)]">2. Delivery</span>
        <span className="text-[var(--text-muted)]">→</span>
        <span className="px-3 py-1 rounded-full bg-[var(--brand-primary)] text-[var(--brand-primary-ink)]">
          3. Payment
        </span>
      </nav>

      <h1 className="text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)] m-0">
        Choose Payment Method
      </h1>

      <form onSubmit={handleConfirmOrder} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Payment Tabs */}
          <div className="grid grid-cols-3 gap-3" role="tablist" aria-label="Payment methods">
            {(
              [
                { id: 'upi', label: 'UPI / GPay', icon: Smartphone },
                { id: 'card', label: 'Card (3D)', icon: CreditCard },
                { id: 'cod', label: 'Cash on Delivery', icon: Banknote },
              ] as const
            ).map((method) => {
              const active = checkoutDraft.paymentMethod === method.id;
              return (
                <button
                  key={method.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setCheckoutDraft({ paymentMethod: method.id });
                    setErrors({});
                  }}
                  className={`p-4 rounded-[var(--radius-card)] border flex flex-col items-center gap-2 text-xs sm:text-sm font-semibold cursor-pointer transition-all ${
                    active
                      ? 'glass-surface border-[var(--brand-primary)] text-[var(--brand-primary)]'
                      : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  <method.icon className="h-5 w-5" aria-hidden="true" />
                  <span>{method.label}</span>
                </button>
              );
            })}
          </div>

          {/* UPI Section */}
          {checkoutDraft.paymentMethod === 'upi' && (
            <div className="rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-6 space-y-5">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setUpiTab('id')}
                  className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                    upiTab === 'id'
                      ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-ink)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  Enter UPI ID
                </button>
                <button
                  type="button"
                  onClick={() => setUpiTab('qr')}
                  className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                    upiTab === 'qr'
                      ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-ink)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  Scan Mock QR
                </button>
              </div>

              {upiTab === 'id' ? (
                <InputField
                  label="UPI ID / VPA"
                  hint="Supports Google Pay, PhonePe, Paytm & BHIM"
                  required
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  error={errors.upiId}
                  placeholder="yourname@okaxis"
                />
              ) : (
                <div className="flex flex-col items-center text-center gap-3 py-4">
                  <div className="p-5 rounded-2xl bg-white text-[#1a120e] shadow-lg">
                    <QrCode className="h-32 w-32" aria-label="Simulated UPI QR code" />
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] m-0">
                    Demo QR ready for <strong className="tabular-nums">₹{totals.total}</strong>. Click Confirm Order below to simulate instant verification.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* 3D Card Section */}
          {checkoutDraft.paymentMethod === 'card' && (
            <div className="rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-6 space-y-6">
              <FlipPaymentCard3D
                cardNumber={cardNumber}
                cardHolder={cardHolder}
                expiry={expiry}
                cvv={cvv}
                isFlipped={isCardFlipped}
                onToggleFlip={() => setIsCardFlipped((f) => !f)}
              />

              <div className="space-y-4">
                <InputField
                  label="Card Number"
                  name="cc-number"
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  required
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  onFocus={() => setIsCardFlipped(false)}
                  error={errors.cardNumber}
                  placeholder="4532 8910 3341 9012"
                />

                <InputField
                  label="Cardholder Name"
                  name="cc-name"
                  autoComplete="cc-name"
                  required
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                  onFocus={() => setIsCardFlipped(false)}
                  placeholder="RAGHUL RAJA"
                />

                <div className="grid grid-cols-2 gap-4">
                  <InputField
                    label="Expiry Date"
                    name="cc-exp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    hint="MM/YY"
                    required
                    value={expiry}
                    onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                    onFocus={() => setIsCardFlipped(false)}
                    error={errors.expiry}
                    placeholder="08/29"
                  />
                  <InputField
                    label="CVV"
                    name="cc-csc"
                    type="password"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    maxLength={4}
                    hint="3 or 4 digits"
                    required
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    onFocus={() => setIsCardFlipped(true)}
                    error={errors.cvv}
                    placeholder="123"
                  />
                </div>
              </div>
            </div>
          )}

          {/* COD Section */}
          {checkoutDraft.paymentMethod === 'cod' && (
            <div className="rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-6 space-y-2">
              <h2 className="text-base font-semibold text-[var(--text-primary)] m-0">
                Pay Cash or UPI on Arrival
              </h2>
              <p className="text-sm text-[var(--text-secondary)] m-0">
                Please keep exact change of <strong className="tabular-nums">₹{totals.total}</strong> ready when your fresh tiffin arrives.
              </p>
            </div>
          )}
        </div>

        {/* Summary & Confirm */}
        <aside className="lg:col-span-5 rounded-[var(--radius-outer)] glass-surface p-6 space-y-5 sticky top-24">
          <h2 className="text-xl font-display font-bold text-[var(--text-primary)] m-0">
            Final Bill
          </h2>
          <div className="space-y-2 text-sm tabular-nums border-y border-[var(--border-subtle)] py-4">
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
            <div className="flex justify-between text-xl font-bold text-[var(--text-primary)] pt-2">
              <span>Payable Now</span>
              <span className="text-[var(--brand-primary)]">₹{totals.total}</span>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={isProcessing}
            loadingText="Processing..."
          >
            Confirm Order · ₹{totals.total}
          </Button>

          <p className="text-xs text-[var(--text-muted)] flex items-center justify-center gap-1.5 m-0">
            <Lock className="h-3.5 w-3.5 text-[var(--veg-fg)]" aria-hidden="true" />
            100% Frontend Demo Checkout — No real transaction is made.
          </p>
        </aside>
      </form>

      {/* Processing Overlay */}
      {isProcessing && (
        <div
          role="status"
          aria-live="assertive"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-6"
        >
          <div className="max-w-sm w-full rounded-[var(--radius-outer)] glass-surface-heavy p-8 text-center space-y-4">
            <CheckCircle2 className="h-12 w-12 text-[var(--brand-primary)] mx-auto animate-pulse" />
            <h2 className="text-xl font-display font-bold text-[var(--text-primary)] m-0">
              Confirming Your Home Meal
            </h2>
            <p className="text-sm text-[var(--text-secondary)] m-0">{processingStep}</p>
          </div>
        </div>
      )}
    </div>
  );
}

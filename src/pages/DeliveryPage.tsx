import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, MapPin, Plus, Trash2 } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { computeCartTotals, useAppStore } from '../store/useAppStore';
import type { SavedAddress } from '../types';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { InputField } from '../components/ui/InputField';

const DELIVERY_SLOTS = [
  'Instant Delivery (25–35 mins)',
  'Lunch Slot · 12:30 PM – 1:15 PM',
  'Evening Tiffin · 5:30 PM – 6:15 PM',
  'Dinner Slot · 8:00 PM – 8:45 PM',
];

export default function DeliveryPage() {
  useDocumentTitle('Delivery Details');
  const navigate = useNavigate();

  const cart = useAppStore((s) => s.cart);
  const appliedCoupon = useAppStore((s) => s.appliedCoupon);
  const addresses = useAppStore((s) => s.addresses);
  const checkoutDraft = useAppStore((s) => s.checkoutDraft);
  const setCheckoutDraft = useAppStore((s) => s.setCheckoutDraft);
  const addAddress = useAppStore((s) => s.addAddress);
  const deleteAddress = useAppStore((s) => s.deleteAddress);

  const [showNewForm, setShowNewForm] = useState(addresses.length === 0);
  const [label, setLabel] = useState<SavedAddress['label']>('Home');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [landmark, setLandmark] = useState('');
  const [pincode, setPincode] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const totals = computeCartTotals(cart, appliedCoupon);

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          title="Your meal bag is empty"
          description="Add dishes before selecting a delivery address."
          actionLabel="Browse Menu"
          onAction={() => navigate('/menu')}
        />
      </div>
    );
  }

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (fullName.trim().length < 2) next.fullName = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Enter a valid email address.';
    if (!/^[6-9]\d{9}$/.test(phone.trim())) next.phone = 'Enter a valid 10-digit mobile Phone Number.';
    if (street.trim().length < 6) next.street = 'Enter complete door number & street address.';
    if (!/^\d{6}$/.test(pincode.trim())) next.pincode = 'Enter a 6-digit Indian PIN code.';

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    addAddress({
      label,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      street: street.trim(),
      landmark: landmark.trim(),
      pincode: pincode.trim(),
      city: 'Bengaluru',
    });

    setShowNewForm(false);
    setFullName('');
    setEmail('');
    setPhone('');
    setStreet('');
    setLandmark('');
    setPincode('');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Stepper */}
      <nav aria-label="Checkout progress" className="flex items-center gap-3 text-xs font-bold">
        <span className="text-[var(--veg-fg)]">1. Bag</span>
        <span className="text-[var(--text-muted)]">→</span>
        <span className="px-3 py-1 rounded-full bg-[var(--brand-primary)] text-[var(--brand-primary-ink)]">
          2. Delivery Details
        </span>
        <span className="text-[var(--text-muted)]">→</span>
        <span className="text-[var(--text-muted)]">3. Payment</span>
      </nav>

      <h1 className="text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)] m-0">
        Where Should We Deliver?
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Saved Addresses */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[var(--text-primary)] m-0">
                Saved Addresses
              </h2>
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={() => setShowNewForm((v) => !v)}
              >
                {showNewForm ? 'Cancel' : 'Add New Address'}
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {addresses.map((addr) => {
                const selected = checkoutDraft.selectedAddressId === addr.id;
                return (
                  <div
                    key={addr.id}
                    className={`rounded-[var(--radius-card)] p-4 border transition-colors ${
                      selected
                        ? 'glass-surface border-[var(--brand-primary)]'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--bg-subtle)] text-[var(--brand-primary)]">
                        {addr.label}
                      </span>
                      {addresses.length > 1 && (
                        <button
                          type="button"
                          onClick={() => deleteAddress(addr.id)}
                          aria-label={`Delete ${addr.label} address`}
                          className="text-[var(--text-muted)] hover:text-[var(--nonveg-fg)] p-1 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setCheckoutDraft({ selectedAddressId: addr.id })}
                      className="w-full text-left cursor-pointer space-y-1"
                    >
                      <p className="font-semibold text-sm text-[var(--text-primary)] m-0">
                        {addr.fullName}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)] m-0 leading-relaxed">
                        {addr.street}
                        {addr.landmark ? `, ${addr.landmark}` : ''}, {addr.city} - {addr.pincode}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] tabular-nums m-0">
                        Phone Number: {addr.phone}
                      </p>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Add Address Form */}
          {showNewForm && (
            <form
              onSubmit={handleSaveAddress}
              noValidate
              className="rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-5 space-y-4"
            >
              <h3 className="text-base font-semibold text-[var(--text-primary)] m-0">
                Add New Delivery Address
              </h3>

              <div className="flex gap-2">
                {(['Home', 'Work', 'PG / Hostel', 'Other'] as const).map((lbl) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setLabel(lbl)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                      label === lbl
                        ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-ink)] border-[var(--brand-primary)]'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="Full Name"
                  name="fullName"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  error={errors.fullName}
                  placeholder="Raghul Raja"
                />
                <InputField
                  label="Email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={errors.email}
                  placeholder="you@example.com"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="Phone Number"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  hint="10-digit mobile number"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  error={errors.phone}
                  placeholder="9876543210"
                />
                <InputField
                  label="PIN Code"
                  name="pincode"
                  type="text"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  hint="6-digit area PIN code"
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  error={errors.pincode}
                  placeholder="560038"
                />
              </div>

              <InputField
                label="Door No., Building & Street"
                name="street"
                autoComplete="street-address"
                required
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                error={errors.street}
                placeholder="42, 12th Main Road, HAL 2nd Stage"
              />

              <InputField
                label="Nearby Landmark (Optional)"
                name="landmark"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="Near BDA Complex"
              />

              <Button type="submit" variant="secondary">
                Save &amp; Select Address
              </Button>
            </form>
          )}

          {/* Delivery Slot */}
          <fieldset className="space-y-2.5 border-0 p-0 m-0">
            <legend className="text-lg font-semibold text-[var(--text-primary)] mb-2">
              Choose Delivery Slot
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DELIVERY_SLOTS.map((slot) => {
                const selected = checkoutDraft.deliverySlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setCheckoutDraft({ deliverySlot: slot })}
                    className={`p-3.5 rounded-[var(--radius-control)] border text-left text-xs font-semibold flex items-center gap-2.5 cursor-pointer ${
                      selected
                        ? 'bg-[var(--bg-subtle)] border-[var(--brand-primary)] text-[var(--text-primary)]'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <Clock className="h-4 w-4 text-[var(--brand-primary)] shrink-0" aria-hidden="true" />
                    <span>{slot}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5 rounded-[var(--radius-outer)] glass-surface p-6 space-y-5 sticky top-24">
          <h2 className="text-xl font-display font-bold text-[var(--text-primary)] m-0">
            Order Summary
          </h2>
          <div className="text-xs text-[var(--text-secondary)] flex items-start gap-2">
            <MapPin className="h-4 w-4 text-[var(--brand-primary)] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Delivering to{' '}
              <strong className="text-[var(--text-primary)]">
                {addresses.find((a) => a.id === checkoutDraft.selectedAddressId)?.label ?? 'Selected Address'}
              </strong>{' '}
              · {checkoutDraft.deliverySlot}
            </span>
          </div>

          <div className="space-y-2 text-sm tabular-nums border-y border-[var(--border-subtle)] py-4">
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>{cart.reduce((s, i) => s + i.quantity, 0)} Items Subtotal</span>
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
                <span>Discount</span>
                <span>-₹{totals.discountAmount}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold text-[var(--text-primary)] pt-2">
              <span>Total Payable</span>
              <span className="text-[var(--brand-primary)]">₹{totals.total}</span>
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            fullWidth
            rightIcon={<ArrowRight className="h-4 w-4" />}
            onClick={() => navigate('/checkout/payment')}
          >
            Continue to Payment
          </Button>
        </aside>
      </div>
    </div>
  );
}

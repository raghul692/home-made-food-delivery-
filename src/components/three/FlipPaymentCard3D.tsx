import { RotateCw } from 'lucide-react';

interface FlipPaymentCard3DProps {
  cardNumber: string;
  cardHolder: string;
  expiry: string;
  cvv: string;
  isFlipped: boolean;
  onToggleFlip: () => void;
}

export function FlipPaymentCard3D({
  cardNumber,
  cardHolder,
  expiry,
  cvv,
  isFlipped,
  onToggleFlip,
}: FlipPaymentCard3DProps) {
  const digits = cardNumber.replace(/\D/g, '');
  const formattedNumber = digits
    ? digits.padEnd(16, '•').replace(/(.{4})/g, '$1 ').trim()
    : '4532 •••• •••• 9012';

  const network = digits.startsWith('5')
    ? 'Mastercard'
    : digits.startsWith('6')
      ? 'RuPay'
      : digits.startsWith('3')
        ? 'Amex'
        : 'VISA';

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="w-full max-w-[360px] h-[212px] perspective-1000">
        <div
          className={`relative w-full h-full transition-transform duration-500 preserve-3d ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* Front Face */}
          <div className="absolute inset-0 backface-hidden rounded-[var(--radius-outer)] p-6 flex flex-col justify-between bg-gradient-to-br from-[#2d1c15] via-[#4a2b1d] to-[#1d120d] text-[#f9f3ea] border border-[#e7b564]/35 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="w-11 h-8 rounded-md bg-gradient-to-br from-[#f3d189] to-[#b57c2d] opacity-90" />
              <span className="text-sm font-bold tracking-wider uppercase text-[#f3d189]">
                {network}
              </span>
            </div>

            <div className="text-lg sm:text-xl font-semibold tracking-[0.14em] tabular-nums">
              {formattedNumber}
            </div>

            <div className="flex items-end justify-between text-xs uppercase tracking-wider">
              <div>
                <p className="text-[#cbbba9] text-[10px] m-0">Cardholder</p>
                <p className="font-semibold text-sm truncate max-w-[190px] m-0">
                  {cardHolder.trim() || 'RAGHUL RAJA'}
                </p>
              </div>
              <div className="text-right tabular-nums">
                <p className="text-[#cbbba9] text-[10px] m-0">Expiry Date</p>
                <p className="font-semibold text-sm m-0">{expiry.trim() || '08/29'}</p>
              </div>
            </div>
          </div>

          {/* Back Face */}
          <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-[var(--radius-outer)] py-6 flex flex-col justify-between bg-gradient-to-br from-[#231510] to-[#3a2319] text-[#f9f3ea] border border-[#e7b564]/35 shadow-2xl">
            <div className="w-full h-10 bg-black/75" />
            <div className="px-6 flex flex-col gap-2">
              <span className="text-[10px] uppercase tracking-widest text-[#cbbba9] text-right">
                Security CVV
              </span>
              <div className="h-10 rounded-md bg-[#f5efe6] text-[#1a120e] px-4 flex items-center justify-end font-bold tracking-[0.22em] tabular-nums">
                {cvv.trim() ? '•'.repeat(cvv.trim().length) : '•••'}
              </div>
            </div>
            <p className="px-6 text-[11px] text-[#cbbba9] m-0">
              Simulated 256-bit Frontend Checkout Preview — No real card charged.
            </p>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onToggleFlip}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--brand-primary)] cursor-pointer py-1"
      >
        <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{isFlipped ? 'Show Front of Card' : 'Flip to CVV Side'}</span>
      </button>
    </div>
  );
}

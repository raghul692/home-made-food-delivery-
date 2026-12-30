export interface CouponRule {
  code: string;
  label: string;
  description: string;
  minSubtotal: number;
  type: 'percent' | 'flat' | 'free-delivery';
  value: number;
  maxDiscount?: number;
}

export const COUPONS: CouponRule[] = [
  {
    code: 'HOME20',
    label: '20% OFF Homemade Feast',
    description: '20% off your order subtotal up to ₹200',
    minSubtotal: 199,
    type: 'percent',
    value: 20,
    maxDiscount: 200,
  },
  {
    code: 'FREEDEL',
    label: 'Free Doorstep Delivery',
    description: 'Waives the ₹40 delivery fee on any order',
    minSubtotal: 149,
    type: 'free-delivery',
    value: 40,
  },
  {
    code: 'FIRSTBITE',
    label: '₹75 Welcome Treat',
    description: 'Flat ₹75 off on orders ₹299 and above',
    minSubtotal: 299,
    type: 'flat',
    value: 75,
  },
];

export function evaluateCoupon(
  rawCode: string,
  subtotal: number,
  deliveryFeeBeforeCoupon: number
): { valid: boolean; discount: number; freeDelivery: boolean; message: string; rule?: CouponRule } {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { valid: false, discount: 0, freeDelivery: false, message: 'Enter a promo code to apply.' };
  }
  const rule = COUPONS.find((c) => c.code === code);
  if (!rule) {
    return {
      valid: false,
      discount: 0,
      freeDelivery: false,
      message: 'Code not recognized. Try HOME20, FREEDEL, or FIRSTBITE.',
    };
  }
  if (subtotal < rule.minSubtotal) {
    return {
      valid: false,
      discount: 0,
      freeDelivery: false,
      message: `Add ₹${rule.minSubtotal - subtotal} more to unlock ${rule.code}.`,
    };
  }
  if (rule.type === 'free-delivery') {
    return {
      valid: true,
      discount: 0,
      freeDelivery: true,
      message:
        deliveryFeeBeforeCoupon === 0
          ? `${rule.code} applied (Free delivery already active!).`
          : `${rule.code} applied! ₹${deliveryFeeBeforeCoupon} delivery fee waived.`,
      rule,
    };
  }
  if (rule.type === 'percent') {
    const rawDiscount = Math.round((subtotal * rule.value) / 100);
    const discount = rule.maxDiscount ? Math.min(rawDiscount, rule.maxDiscount) : rawDiscount;
    return {
      valid: true,
      discount,
      freeDelivery: false,
      message: `${rule.code} applied! You saved ₹${discount}.`,
      rule,
    };
  }
  return {
    valid: true,
    discount: rule.value,
    freeDelivery: false,
    message: `${rule.code} applied! Flat ₹${rule.value} off.`,
    rule,
  };
}

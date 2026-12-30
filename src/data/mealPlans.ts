import type { MealPlan } from '../types';

export const MEAL_PLANS: MealPlan[] = [
  {
    id: 'plan-5-weekday',
    name: '5-Day Weekday Office Tiffin',
    durationDays: 5,
    badge: 'Most Popular',
    description:
      'Freshly cooked homestyle lunch or dinner delivered Mon–Fri to your desk or doorstep. Skip or reschedule any day with one tap.',
    basePricePerMeal: 199,
    discountPercent: 12,
    highlights: [
      'Rotate daily between South & North Indian kitchens',
      'Zero delivery fee on every scheduled tiffin',
      'Pause or skip up to 2 days seamlessly',
    ],
    sampleMenu: [
      'Mon: Royal South Indian Thali',
      'Tue: Chana Masala & 4 Ghee Phulkas',
      'Wed: Foxtail Millet Protein Bowl',
      'Thu: Slow-Simmered Rajma Chawal',
      'Fri: Chef Special Dum Biryani / Veg Pulao',
    ],
  },
  {
    id: 'plan-7-weekly',
    name: '7-Day Full Homestyle Plan',
    durationDays: 7,
    badge: 'Best Balance',
    description:
      'Complete week of nourishing homemade meals including weekend chef specials. Ideal for students, bachelors, and busy households.',
    basePricePerMeal: 189,
    discountPercent: 18,
    highlights: [
      'Includes Sunday special feast & sweet payasam',
      'Customizable spice level & portion preferences',
      'Priority morning & evening delivery slots',
    ],
    sampleMenu: [
      'Mon–Fri: Rotating Thali, Tiffin & Curry Combos',
      'Sat: Crisp Mysore Masala Dosa + Filter Coffee',
      'Sun: Festive Family Handi & Homemade Dessert',
    ],
  },
  {
    id: 'plan-30-monthly',
    name: '30-Day Monthly Home Kitchen',
    durationDays: 30,
    badge: 'Maximum Savings',
    description:
      'Your personal home chef for an entire month. Maximum per-meal savings with dedicated kitchen pairing and nutrition tracking.',
    basePricePerMeal: 169,
    discountPercent: 25,
    highlights: [
      'Save up to 25% vs individual orders',
      'Dedicated verified home chef + nutritionist check-in',
      'Free packaging & zero delivery charges all month',
    ],
    sampleMenu: [
      '30 rotating seasonal menus with zero repeats in a week',
      'Custom low-oil / high-protein / senior-friendly tweaks',
      'Complimentary weekend sweet treats',
    ],
  },
];

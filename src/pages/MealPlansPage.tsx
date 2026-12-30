import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, Check, Flame, ShieldCheck, Sparkles } from 'lucide-react';
import { MEAL_PLANS } from '../data/mealPlans';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAppStore } from '../store/useAppStore';
import type { DietaryType, SpiceLevel } from '../types';
import { Button } from '../components/ui/Button';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function MealPlansPage() {
  useDocumentTitle('Daily & Weekly Tiffin Meal Plans');
  const navigate = useNavigate();
  const addToCart = useAppStore((s) => s.addToCart);
  const setCartDrawerOpen = useAppStore((s) => s.setCartDrawerOpen);

  const [selectedPlanId, setSelectedPlanId] = useState(MEAL_PLANS[0].id);
  const [dietary, setDietary] = useState<DietaryType>('veg');
  const [mealTime, setMealTime] = useState<'Lunch' | 'Dinner' | 'Both'>('Lunch');
  const [spiceLevel, setSpiceLevel] = useState<SpiceLevel>('Medium');
  const [skippedDays, setSkippedDays] = useState<string[]>(['Sun']);

  const selectedPlan = MEAL_PLANS.find((p) => p.id === selectedPlanId) ?? MEAL_PLANS[0];

  const pricing = useMemo(() => {
    const mealsPerDay = mealTime === 'Both' ? 2 : 1;
    const dietaryAddon = dietary === 'non-veg' ? 35 : 0;
    const activeDays =
      selectedPlan.durationDays === 5
        ? Math.max(3, 5 - skippedDays.filter((d) => !['Sat', 'Sun'].includes(d)).length)
        : selectedPlan.durationDays === 7
          ? Math.max(4, 7 - skippedDays.length)
          : Math.max(20, 30 - skippedDays.length * 4);

    const totalMeals = activeDays * mealsPerDay;
    const regularPrice = totalMeals * (selectedPlan.basePricePerMeal + 30 + dietaryAddon);
    const planPrice = totalMeals * (selectedPlan.basePricePerMeal + dietaryAddon);
    const savings = Math.max(0, regularPrice - planPrice);

    return { activeDays, totalMeals, regularPrice, planPrice, savings };
  }, [selectedPlan, dietary, mealTime, skippedDays]);

  const toggleSkipDay = (day: string) => {
    setSkippedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev.slice(-2), day]
    );
  };

  const handleSubscribe = () => {
    addToCart({
      type: 'meal-plan',
      mealPlanId: selectedPlan.id,
      title: `${selectedPlan.name} (${mealTime})`,
      subtitle: `${pricing.totalMeals} homemade meals · ${dietary === 'veg' ? 'Pure Veg' : 'Veg & Non-Veg'}`,
      image:
        dietary === 'veg'
          ? '/assets/dishes/south-indian-thali.webp'
          : '/assets/dishes/hyderabadi-biryani.webp',
      dietary,
      unitPrice: pricing.planPrice,
      quantity: 1,
      spiceLevel,
      chefName: 'Curated Home Kitchen Rotation',
    });
    setCartDrawerOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div className="max-w-2xl space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold micro-tag text-[var(--brand-primary)]">
          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
          Flexible Home Tiffins
        </span>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)] m-0">
          Daily &amp; Weekly Meal Plans
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-secondary)] m-0">
          Enjoy fresh home-cooked lunches and dinners every day without repeating dishes or paying delivery fees.
        </p>
      </div>

      {/* Plan Tier Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {MEAL_PLANS.map((plan) => {
          const active = plan.id === selectedPlanId;
          return (
            <button
              key={plan.id}
              type="button"
              onClick={() => setSelectedPlanId(plan.id)}
              aria-pressed={active}
              className={`text-left rounded-[var(--radius-card)] p-6 border transition-all cursor-pointer flex flex-col gap-4 ${
                active
                  ? 'glass-surface border-[var(--brand-primary)] shadow-[var(--shadow-glow)]'
                  : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold micro-tag bg-[var(--bg-subtle)] text-[var(--brand-primary)]">
                  {plan.badge}
                </span>
                <span className="text-xs font-bold text-[var(--veg-fg)]">
                  Save {plan.discountPercent}%
                </span>
              </div>

              <div>
                <h2 className="text-xl font-display font-bold text-[var(--text-primary)] m-0">
                  {plan.name}
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mt-1.5 mb-0">
                  {plan.description}
                </p>
              </div>

              <div className="tabular-nums pt-2">
                <span className="text-2xl font-bold text-[var(--text-primary)]">
                  ₹{plan.basePricePerMeal}
                </span>
                <span className="text-xs text-[var(--text-muted)]"> / meal</span>
              </div>

              <ul className="space-y-1.5 list-none p-0 m-0 text-xs text-[var(--text-secondary)]">
                {plan.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <Check className="h-3.5 w-3.5 text-[var(--veg-fg)] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>

      {/* Customizer & Live Savings Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 rounded-[var(--radius-outer)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-6 space-y-6">
          <h2 className="text-2xl font-display font-bold text-[var(--text-primary)] m-0">
            Customize Your {selectedPlan.name}
          </h2>

          {/* Dietary */}
          <fieldset className="space-y-2 border-0 p-0 m-0">
            <legend className="text-sm font-semibold text-[var(--text-primary)] mb-2">
              1. Dietary Preference
            </legend>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  { id: 'veg', label: 'Pure Vegetarian', sub: 'Thalis, Sabzi, Dal & Millet' },
                  { id: 'non-veg', label: 'Veg + Non-Veg Mix', sub: 'Includes Biryani & Chicken Curries' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDietary(opt.id)}
                  className={`p-3.5 rounded-[var(--radius-control)] border text-left cursor-pointer ${
                    dietary === opt.id
                      ? 'bg-[var(--bg-subtle)] border-[var(--brand-primary)]'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)]'
                  }`}
                >
                  <p className="text-sm font-bold text-[var(--text-primary)] m-0">{opt.label}</p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5 mb-0">{opt.sub}</p>
                </button>
              ))}
            </div>
          </fieldset>

          {/* Meal Slot */}
          <fieldset className="space-y-2 border-0 p-0 m-0">
            <legend className="text-sm font-semibold text-[var(--text-primary)] mb-2">
              2. Daily Meal Schedule
            </legend>
            <div className="grid grid-cols-3 gap-2.5">
              {(['Lunch', 'Dinner', 'Both'] as const).map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setMealTime(slot)}
                  className={`min-h-[46px] rounded-[var(--radius-control)] border text-sm font-semibold cursor-pointer ${
                    mealTime === slot
                      ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-ink)] border-[var(--brand-primary)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Spice Level */}
          <fieldset className="space-y-2 border-0 p-0 m-0">
            <legend className="text-sm font-semibold text-[var(--text-primary)] mb-2">
              3. Preferred Spice Level
            </legend>
            <div className="grid grid-cols-3 gap-2.5">
              {(['Mild', 'Medium', 'Homestyle Spicy'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSpiceLevel(lvl)}
                  className={`min-h-[46px] px-2 rounded-[var(--radius-control)] border text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                    spiceLevel === lvl
                      ? 'bg-[var(--bg-subtle)] text-[var(--brand-primary)] border-[var(--brand-primary)]'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lvl}</span>
                </button>
              ))}
            </div>
          </fieldset>

          {/* Skip Day Selector */}
          <fieldset className="space-y-2 border-0 p-0 m-0">
            <legend className="text-sm font-semibold text-[var(--text-primary)] mb-1">
              4. Skip Days (Optional — Pause up to 3 days/week)
            </legend>
            <div className="flex flex-wrap gap-2">
              {WEEKDAYS.map((day) => {
                const isSkipped = skippedDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={isSkipped}
                    onClick={() => toggleSkipDay(day)}
                    className={`min-h-[40px] px-3.5 rounded-full text-xs font-bold border cursor-pointer ${
                      isSkipped
                        ? 'bg-[var(--nonveg-bg)] text-[var(--nonveg-fg)] border-[var(--nonveg-border)] line-through'
                        : 'bg-[var(--veg-bg)] text-[var(--veg-fg)] border-[var(--veg-border)]'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Sample Menu Preview */}
          <div className="rounded-[var(--radius-inner)] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-4">
            <h3 className="text-sm font-bold text-[var(--text-primary)] mb-2 m-0">
              Sample Rotating Home Menu
            </h3>
            <ul className="space-y-1.5 list-none p-0 m-0 text-xs text-[var(--text-secondary)]">
              {selectedPlan.sampleMenu.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Live Savings Summary */}
        <aside className="lg:col-span-5 rounded-[var(--radius-outer)] glass-surface p-6 space-y-5 sticky top-24">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold micro-tag text-[var(--brand-primary)] inline-flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Live Tiffin Quote
            </span>
            <span className="text-xs font-semibold text-[var(--veg-fg)]">
              Zero Delivery Fee
            </span>
          </div>

          <h2 className="text-2xl font-display font-bold text-[var(--text-primary)] m-0">
            {selectedPlan.name}
          </h2>

          <div className="space-y-2.5 text-sm tabular-nums border-y border-[var(--border-subtle)] py-4">
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>Active Delivery Days</span>
              <span className="font-semibold text-[var(--text-primary)]">{pricing.activeDays} days</span>
            </div>
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>Total Homemade Meals</span>
              <span className="font-semibold text-[var(--text-primary)]">{pricing.totalMeals} meals</span>
            </div>
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>Spice &amp; Diet</span>
              <span className="font-semibold text-[var(--text-primary)]">
                {dietary === 'veg' ? 'Pure Veg' : 'Mixed'} · {spiceLevel}
              </span>
            </div>
            <div className="flex justify-between text-[var(--text-muted)] line-through">
              <span>À La Carte Value</span>
              <span>₹{pricing.regularPrice}</span>
            </div>
            <div className="flex justify-between text-[var(--veg-fg)] font-bold">
              <span>Subscription Savings</span>
              <span>-₹{pricing.savings}</span>
            </div>
          </div>

          <div className="flex items-baseline justify-between tabular-nums">
            <span className="text-sm font-semibold text-[var(--text-secondary)]">Plan Total</span>
            <span className="text-3xl font-display font-bold text-[var(--brand-primary)]">
              ₹{pricing.planPrice}
            </span>
          </div>

          <Button variant="primary" size="lg" fullWidth onClick={handleSubscribe}>
            Subscribe &amp; Add to Bag
          </Button>

          <Button
            variant="ghost"
            size="sm"
            fullWidth
            onClick={() => navigate('/menu')}
          >
            Prefer single orders? Browse Menu
          </Button>

          <p className="text-xs text-[var(--text-muted)] flex items-center justify-center gap-1.5 m-0">
            <ShieldCheck className="h-4 w-4 text-[var(--veg-fg)]" aria-hidden="true" />
            Pause, swap dishes, or cancel anytime in 1 tap.
          </p>
        </aside>
      </div>
    </div>
  );
}

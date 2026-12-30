import { Suspense, lazy, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Award,
  CalendarDays,
  ChefHat,
  Clock,
  HeartHandshake,
  Leaf,
  PackageCheck,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { CHEFS } from '../data/chefs';
import { DISHES } from '../data/dishes';
import { MEAL_PLANS } from '../data/mealPlans';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAppStore } from '../store/useAppStore';
import { LinkButton } from '../components/ui/Button';
import { DishCard } from '../components/ui/DishCard';

const HeroDishStage = lazy(() =>
  import('../components/three/HeroDishStage').then((m) => ({ default: m.HeroDishStage }))
);

gsap.registerPlugin(ScrollTrigger);

const STORY_STEPS = [
  {
    step: '01',
    title: 'Dawn Market Sourcing',
    body: 'Verified home chefs pick fresh farm produce and stone-ground spices every morning—never frozen stock.',
    icon: Leaf,
  },
  {
    step: '02',
    title: 'Small-Batch Home Cooking',
    body: 'Meals are simmered to order in FSSAI-inspected home kitchens with zero soda, artificial colors, or preservatives.',
    icon: ChefHat,
  },
  {
    step: '03',
    title: 'Tamper-Sealed Eco Packing',
    body: 'Packed hot in food-grade, spill-proof containers labeled with chef signature and allergen transparency.',
    icon: PackageCheck,
  },
  {
    step: '04',
    title: 'Warm Doorstep Arrival',
    body: 'Tracked live from the home kitchen tawa to your dining table within 30 minutes or scheduled tiffin slots.',
    icon: Clock,
  },
];

export default function LandingPage() {
  useDocumentTitle('Fresh Homemade Meals from Verified Home Chefs');
  const reducedMotion = useAppStore((s) => s.preferences.reducedMotion);
  const vegOnlyMode = useAppStore((s) => s.preferences.vegOnlyMode);
  const rootRef = useRef<HTMLDivElement>(null);

  const featuredDishes = DISHES.filter(
    (d) => d.isFeatured && (!vegOnlyMode || d.dietary === 'veg')
  ).slice(0, 6);

  useEffect(() => {
    if (reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const ctx = gsap.context(() => {
      gsap.from('.hb-hero-stagger', {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.09,
        ease: 'power3.out',
      });

      gsap.from('.hb-story-card', {
        y: 28,
        opacity: 0,
        duration: 0.65,
        stagger: 0.12,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.hb-story-section',
          start: 'top 82%',
          once: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div ref={rootRef} className="space-y-20 pb-8">
      {/* HERO SECTION */}
      <section className="relative pt-6 sm:pt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="hb-hero-stagger inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--veg-bg)] border border-[var(--veg-border)] text-[var(--veg-fg)] text-xs font-bold micro-tag">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>FSSAI Inspected Home Kitchens</span>
            </div>

            <h1 className="hb-hero-stagger text-4xl sm:text-5xl lg:text-6xl font-display font-bold text-[var(--text-primary)] tracking-[-0.035em] leading-[1.06] m-0">
              Authentic homemade meals, simmered fresh in real neighborhood kitchens.
            </h1>

            <p className="hb-hero-stagger text-base sm:text-lg text-[var(--text-secondary)] max-w-xl leading-relaxed m-0">
              Skip mass-produced takeout. Order soulful South Indian thalis, clay-pot biryanis, and macro-balanced millet tiffins crafted daily by vetted home chefs.
            </p>

            <div className="hb-hero-stagger flex flex-wrap items-center gap-3.5 pt-1">
              <LinkButton
                to="/menu"
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Explore Today&apos;s Kitchens
              </LinkButton>
              <LinkButton
                to="/meal-plans"
                variant="secondary"
                size="lg"
                leftIcon={<CalendarDays className="h-4 w-4 text-[var(--brand-primary)]" />}
              >
                View Meal Plans
              </LinkButton>
            </div>

            {/* Trust Stats */}
            <div className="hb-hero-stagger grid grid-cols-3 gap-4 pt-4 border-t border-[var(--border-subtle)] max-w-lg">
              <div>
                <p className="text-2xl font-display font-bold tabular-nums text-[var(--text-primary)] m-0">
                  15,900+
                </p>
                <p className="text-xs text-[var(--text-muted)] m-0">Homestyle Meals Served</p>
              </div>
              <div>
                <p className="text-2xl font-display font-bold tabular-nums text-[var(--brand-primary)] m-0">
                  4.86★
                </p>
                <p className="text-xs text-[var(--text-muted)] m-0">Average Chef Rating</p>
              </div>
              <div>
                <p className="text-2xl font-display font-bold tabular-nums text-[var(--veg-fg)] m-0">
                  0%
                </p>
                <p className="text-xs text-[var(--text-muted)] m-0">Preservatives or Soda</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <Suspense
              fallback={
                <div className="rounded-[var(--radius-outer)] glass-surface min-h-[420px] sm:min-h-[490px] p-6 flex flex-col justify-between">
                  <div className="hb-skeleton h-6 w-40 rounded-full" />
                  <div className="hb-skeleton w-64 h-64 rounded-full mx-auto" />
                  <div className="hb-skeleton h-16 w-full rounded-[var(--radius-inner)]" />
                </div>
              }
            >
              <HeroDishStage />
            </Suspense>
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section aria-label="Home Bites Quality Guarantees" className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            { icon: ShieldCheck, title: 'Verified Home Chefs', sub: 'Background & kitchen audited' },
            { icon: Leaf, title: 'Zero Preservatives', sub: 'Cold-pressed oils & fresh spices' },
            { icon: PackageCheck, title: 'Hygienic Packing', sub: 'Tamper-evident eco containers' },
            { icon: HeartHandshake, title: 'On-Time Delivery', sub: 'Instant or scheduled tiffin slots' },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4 flex items-start gap-3"
            >
              <span className="w-10 h-10 rounded-[var(--radius-control)] bg-[var(--bg-subtle)] text-[var(--brand-primary)] flex items-center justify-center shrink-0">
                <item.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-[var(--text-primary)] m-0 font-sans tracking-normal">
                  {item.title}
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5 mb-0">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SCROLL STORYTELLING: FROM HOME KITCHEN TO YOUR TABLE */}
      <section className="hb-story-section max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold micro-tag text-[var(--brand-primary)] mb-2">
              How Home Bites Works
            </p>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)] m-0">
              From Home Kitchen to Your Table
            </h2>
          </div>
          <p className="text-sm text-[var(--text-secondary)] max-w-md m-0">
            Every meal is cooked in small batches by a named neighborhood cook—never from an industrial cloud kitchen.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STORY_STEPS.map((s) => (
            <div
              key={s.step}
              className="hb-story-card rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-5 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold micro-tag text-[var(--brand-primary)] tabular-nums">
                  Step {s.step}
                </span>
                <s.icon className="h-5 w-5 text-[var(--brand-primary)]" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-semibold text-[var(--text-primary)] m-0">{s.title}</h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed m-0">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED DELICIOUS FOODS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold micro-tag text-[var(--brand-primary)] mb-2">
              Cooked Fresh Today
            </p>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)] m-0">
              Delicious Foods from Local Kitchens
            </h2>
          </div>
          <LinkButton
            to="/menu"
            variant="outline"
            size="sm"
            className="shrink-0"
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Full Menu ({DISHES.length})
          </LinkButton>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredDishes.map((dish) => (
            <DishCard key={dish.id} dish={dish} />
          ))}
        </div>
      </section>

      {/* VERIFIED HOME CHEFS SPOTLIGHT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold micro-tag text-[var(--brand-primary)] mb-2">
              Meet the Makers
            </p>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)] m-0">
              Verified Neighborhood Home Chefs
            </h2>
          </div>
          <LinkButton to="/chefs" variant="outline" size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>
            All Home Chefs
          </LinkButton>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CHEFS.map((chef) => (
            <Link
              key={chef.id}
              to={`/chefs/${chef.id}`}
              className="group rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-5 flex flex-col gap-4 hover:border-[var(--brand-primary)] transition-colors"
            >
              <div className="flex items-center gap-3.5">
                <img
                  src={chef.avatar}
                  alt={chef.name}
                  loading="lazy"
                  className="w-14 h-14 rounded-full object-cover border-2 border-[var(--brand-primary)] shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-[var(--text-primary)] group-hover:text-[var(--brand-primary)] truncate m-0">
                    {chef.name}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] truncate m-0">
                    {chef.neighborhood} · {chef.experienceYears} yrs exp
                  </p>
                </div>
              </div>
              <p className="text-xs font-semibold text-[var(--brand-primary)] m-0">
                {chef.kitchenName}
              </p>
              <p className="text-sm text-[var(--text-secondary)] line-clamp-2 m-0">
                {chef.bio}
              </p>
              <div className="mt-auto pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs tabular-nums">
                <span className="inline-flex items-center gap-1 font-bold text-[var(--text-primary)]">
                  <Star className="h-3.5 w-3.5 fill-[var(--brand-primary)] text-[var(--brand-primary)]" />
                  {chef.rating}
                </span>
                <span className="text-[var(--veg-fg)] font-semibold inline-flex items-center gap-1">
                  <Award className="h-3.5 w-3.5" />
                  {chef.hygieneScore}% Hygiene
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* WEEKLY TIFFIN & SUBSCRIPTION BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="rounded-[var(--radius-outer)] glass-surface p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-subtle)] text-[var(--brand-primary)] text-xs font-bold micro-tag">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              Save up to 25% on Daily Tiffins
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)] m-0">
              Subscribe to Effortless Homestyle Lunches &amp; Dinners
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] m-0 leading-relaxed">
              Choose 5-Day Weekday, 7-Day Full Week, or 30-Day Monthly plans. Customize Veg/Non-Veg, spice level, and skip any day on the go.
            </p>
            <div className="pt-2">
              <LinkButton
                to="/meal-plans"
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Customize Your Meal Plan
              </LinkButton>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
            {MEAL_PLANS.map((plan) => (
              <Link
                key={plan.id}
                to="/meal-plans"
                className="rounded-[var(--radius-inner)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4 flex items-center justify-between hover:border-[var(--brand-primary)] transition-colors"
              >
                <div>
                  <span className="text-[11px] font-bold micro-tag text-[var(--brand-primary)]">
                    {plan.badge}
                  </span>
                  <h3 className="text-base font-semibold text-[var(--text-primary)] m-0">
                    {plan.name}
                  </h3>
                </div>
                <div className="text-right tabular-nums shrink-0">
                  <p className="text-base font-bold text-[var(--text-primary)] m-0">
                    ₹{plan.basePricePerMeal}
                  </p>
                  <p className="text-[11px] text-[var(--veg-fg)] font-semibold m-0">
                    Save {plan.discountPercent}%
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

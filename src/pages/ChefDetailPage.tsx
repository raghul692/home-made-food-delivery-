import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Award, Heart, MapPin, ShieldCheck, Star } from 'lucide-react';
import { getChefById } from '../data/chefs';
import { DISHES } from '../data/dishes';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAppStore } from '../store/useAppStore';
import { DishCard } from '../components/ui/DishCard';
import { EmptyState } from '../components/ui/EmptyState';

export default function ChefDetailPage() {
  const { id } = useParams();
  const chef = getChefById(id ?? '');
  useDocumentTitle(chef ? chef.name : 'Chef Not Found');

  const favoriteChefIds = useAppStore((s) => s.favoriteChefIds);
  const toggleFavoriteChef = useAppStore((s) => s.toggleFavoriteChef);

  if (!chef) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          title="Home chef kitchen not found"
          description="This kitchen profile may have rotated off today's schedule."
          actionLabel="Explore All Home Chefs"
          onAction={() => {
            window.location.href = '/chefs';
          }}
        />
      </div>
    );
  }

  const isFav = favoriteChefIds.includes(chef.id);
  const chefDishes = DISHES.filter((d) => d.chefId === chef.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <Link
        to="/chefs"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--brand-primary)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Home Chefs
      </Link>

      {/* Chef Hero Card */}
      <div className="rounded-[var(--radius-outer)] glass-surface p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-4">
          <img
            src={chef.avatar}
            alt={chef.name}
            className="w-full max-w-[300px] aspect-square rounded-[var(--radius-card)] object-cover border-2 border-[var(--brand-primary)] mx-auto"
          />
        </div>
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-xs font-bold micro-tag text-[var(--brand-primary)]">
                {chef.kitchenName}
              </span>
              <h1 className="text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)] m-0">
                {chef.name}
              </h1>
              <p className="text-sm text-[var(--text-secondary)] flex items-center gap-1.5 mt-1 mb-0">
                <MapPin className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                {chef.neighborhood}, {chef.city} · {chef.fssaiNumber}
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleFavoriteChef(chef.id)}
              aria-pressed={isFav}
              className="min-h-[44px] px-4 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-subtle)] inline-flex items-center gap-2 text-xs font-semibold cursor-pointer"
            >
              <Heart
                className={`h-4 w-4 ${isFav ? 'fill-[var(--nonveg-fg)] text-[var(--nonveg-fg)]' : ''}`}
              />
              <span>{isFav ? 'Favorited' : 'Save Chef'}</span>
            </button>
          </div>

          <p className="text-base text-[var(--text-primary)] leading-relaxed m-0">{chef.story}</p>

          <div className="flex flex-wrap gap-2">
            {chef.badges.map((b) => (
              <span
                key={b}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--veg-bg)] text-[var(--veg-fg)] border border-[var(--veg-border)]"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {b}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[var(--border-subtle)] max-w-md tabular-nums">
            <div>
              <p className="text-xl font-bold text-[var(--text-primary)] m-0 flex items-center gap-1">
                <Star className="h-4 w-4 fill-[var(--brand-primary)] text-[var(--brand-primary)]" />
                {chef.rating}
              </p>
              <p className="text-xs text-[var(--text-muted)] m-0">Customer Rating</p>
            </div>
            <div>
              <p className="text-xl font-bold text-[var(--veg-fg)] m-0 flex items-center gap-1">
                <Award className="h-4 w-4" />
                {chef.hygieneScore}%
              </p>
              <p className="text-xs text-[var(--text-muted)] m-0">Kitchen Hygiene</p>
            </div>
            <div>
              <p className="text-xl font-bold text-[var(--text-primary)] m-0">
                {chef.mealsServed.toLocaleString('en-IN')}
              </p>
              <p className="text-xs text-[var(--text-muted)] m-0">Meals Delivered</p>
            </div>
          </div>
        </div>
      </div>

      {/* Kitchen Gallery */}
      <section className="space-y-4">
        <h2 className="text-2xl font-display font-bold text-[var(--text-primary)] m-0">
          Inside {chef.name.split(' ')[0]}&apos;s Kitchen
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {chef.kitchenPhotos.map((photo, idx) => (
            <img
              key={idx}
              src={photo}
              alt={`${chef.kitchenName} preview ${idx + 1}`}
              className={`w-full h-56 object-cover rounded-[var(--radius-card)] border border-[var(--border-subtle)] ${
                idx === 0 ? 'object-top' : 'object-center'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Signature Dishes */}
      <section className="space-y-5">
        <h2 className="text-2xl font-display font-bold text-[var(--text-primary)] m-0">
          Signature Homemade Dishes ({chefDishes.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {chefDishes.map((dish) => (
            <DishCard key={dish.id} dish={dish} />
          ))}
        </div>
      </section>
    </div>
  );
}

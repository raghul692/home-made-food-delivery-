import { Link } from 'react-router-dom';
import { Award, Heart, MapPin, ShieldCheck, Star, Utensils } from 'lucide-react';
import { CHEFS } from '../data/chefs';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useSimulatedAsync } from '../hooks/useSimulatedAsync';
import { useAppStore } from '../store/useAppStore';
import { ChefCardSkeleton } from '../components/ui/Skeletons';

export default function ChefsPage() {
  useDocumentTitle('Verified Home Chefs');
  const isLoading = useSimulatedAsync(200);
  const favoriteChefIds = useAppStore((s) => s.favoriteChefIds);
  const toggleFavoriteChef = useAppStore((s) => s.toggleFavoriteChef);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="space-y-2 max-w-2xl">
        <p className="text-xs font-bold micro-tag text-[var(--brand-primary)] m-0">
          Verified Neighborhood Kitchens
        </p>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)] m-0">
          Meet Our Home Chefs
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-secondary)] m-0">
          Every Home Bites chef passes in-person kitchen hygiene audits, FSSAI registration checks, and tasting reviews.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <ChefCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CHEFS.map((chef) => {
            const isFav = favoriteChefIds.includes(chef.id);
            return (
              <article
                key={chef.id}
                className="rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-6 flex flex-col gap-4 shadow-[var(--shadow-card)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={chef.avatar}
                      alt={chef.name}
                      className="w-20 h-20 rounded-2xl object-cover border-2 border-[var(--brand-primary)] shrink-0"
                    />
                    <div>
                      <span className="text-xs font-bold text-[var(--brand-primary)] micro-tag">
                        {chef.kitchenName}
                      </span>
                      <h2 className="text-xl font-display font-bold text-[var(--text-primary)] m-0">
                        {chef.name}
                      </h2>
                      <p className="text-xs text-[var(--text-muted)] flex items-center gap-1 mt-1 mb-0">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {chef.neighborhood}, {chef.city} · {chef.experienceYears} years cooking
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleFavoriteChef(chef.id)}
                    aria-pressed={isFav}
                    aria-label={isFav ? `Unfavorite ${chef.name}` : `Favorite ${chef.name}`}
                    className="min-h-[40px] min-w-[40px] rounded-full bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center justify-center cursor-pointer"
                  >
                    <Heart
                      className={`h-4 w-4 ${isFav ? 'fill-[var(--nonveg-fg)] text-[var(--nonveg-fg)]' : 'text-[var(--text-secondary)]'}`}
                    />
                  </button>
                </div>

                <p className="text-sm text-[var(--text-secondary)] leading-relaxed m-0">
                  {chef.bio}
                </p>

                <div className="flex flex-wrap gap-2">
                  {chef.badges.map((badge) => (
                    <span
                      key={badge}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
                    >
                      <ShieldCheck className="h-3 w-3 text-[var(--veg-fg)]" aria-hidden="true" />
                      {badge}
                    </span>
                  ))}
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-4 text-xs tabular-nums">
                    <span className="inline-flex items-center gap-1 font-bold text-[var(--text-primary)]">
                      <Star className="h-4 w-4 fill-[var(--brand-primary)] text-[var(--brand-primary)]" />
                      {chef.rating} Rating
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[var(--veg-fg)]">
                      <Award className="h-4 w-4" />
                      {chef.hygieneScore}% Hygiene
                    </span>
                    <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                      <Utensils className="h-3.5 w-3.5" />
                      {chef.mealsServed.toLocaleString('en-IN')} meals
                    </span>
                  </div>

                  <Link
                    to={`/chefs/${chef.id}`}
                    className="text-sm font-bold text-[var(--brand-primary)] hover:underline"
                  >
                    View Kitchen &amp; Menu →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

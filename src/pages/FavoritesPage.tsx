import { Link, useNavigate } from 'react-router-dom';
import { Heart, Star } from 'lucide-react';
import { CHEFS } from '../data/chefs';
import { DISHES } from '../data/dishes';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAppStore } from '../store/useAppStore';
import { DishCard } from '../components/ui/DishCard';
import { EmptyState } from '../components/ui/EmptyState';

export default function FavoritesPage() {
  useDocumentTitle('Saved Favorites');
  const navigate = useNavigate();
  const favoriteDishIds = useAppStore((s) => s.favoriteDishIds);
  const favoriteChefIds = useAppStore((s) => s.favoriteChefIds);

  const favDishes = DISHES.filter((d) => favoriteDishIds.includes(d.id));
  const favChefs = CHEFS.filter((c) => favoriteChefIds.includes(c.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div>
        <p className="text-xs font-bold micro-tag text-[var(--brand-primary)] m-0">
          Your Personal Kitchen List
        </p>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)] m-0">
          Saved Dishes &amp; Home Chefs
        </h1>
      </div>

      {favDishes.length === 0 && favChefs.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-7 w-7" />}
          title="No favorites saved yet"
          description="Tap the heart icon on any dish or home chef kitchen to find your comfort meals fast."
          actionLabel="Explore Menu"
          onAction={() => navigate('/menu')}
        />
      ) : (
        <>
          {favDishes.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-2xl font-display font-bold text-[var(--text-primary)] m-0">
                Favorite Dishes ({favDishes.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {favDishes.map((dish) => (
                  <DishCard key={dish.id} dish={dish} />
                ))}
              </div>
            </section>
          )}

          {favChefs.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-2xl font-display font-bold text-[var(--text-primary)] m-0">
                Favorite Home Chefs ({favChefs.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {favChefs.map((chef) => (
                  <Link
                    key={chef.id}
                    to={`/chefs/${chef.id}`}
                    className="rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-5 flex items-center gap-4 hover:border-[var(--brand-primary)] transition-colors"
                  >
                    <img
                      src={chef.avatar}
                      alt={chef.name}
                      className="w-16 h-16 rounded-full object-cover border-2 border-[var(--brand-primary)]"
                    />
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-[var(--text-primary)] truncate m-0">
                        {chef.name}
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)] truncate m-0">
                        {chef.kitchenName}
                      </p>
                      <p className="text-xs font-semibold text-[var(--brand-primary)] mt-1 mb-0 inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 fill-current" />
                        {chef.rating} · {chef.neighborhood}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

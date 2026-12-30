import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { DISHES } from '../data/dishes';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useSimulatedAsync } from '../hooks/useSimulatedAsync';
import { useAppStore } from '../store/useAppStore';
import { DishCard } from '../components/ui/DishCard';
import { DishCardSkeleton } from '../components/ui/Skeletons';
import { EmptyState } from '../components/ui/EmptyState';

type FilterChip =
  | 'all'
  | 'veg'
  | 'non-veg'
  | 'millet'
  | 'under-199'
  | 'top-rated'
  | 'express';

type SortOption = 'recommended' | 'price-asc' | 'price-desc' | 'rating' | 'prep-time';

export default function MenuPage() {
  useDocumentTitle("Today's Kitchen Menu");
  const [searchParams] = useSearchParams();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const vegOnlyMode = useAppStore((s) => s.preferences.vegOnlyMode);
  const recentSearches = useAppStore((s) => s.recentSearches);
  const addRecentSearch = useAppStore((s) => s.addRecentSearch);
  const clearRecentSearches = useAppStore((s) => s.clearRecentSearches);

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterChip>(vegOnlyMode ? 'veg' : 'all');
  const [sortBy, setSortBy] = useState<SortOption>('recommended');

  const isLoading = useSimulatedAsync(220, activeFilter);

  useEffect(() => {
    if (searchParams.get('focus') === 'search') {
      searchInputRef.current?.focus();
    }
  }, [searchParams]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedQuery(query.trim().toLowerCase());
      if (query.trim().length >= 3) {
        addRecentSearch(query.trim());
      }
    }, 240);
    return () => window.clearTimeout(t);
  }, [query, addRecentSearch]);

  const filteredDishes = useMemo(() => {
    let list = DISHES.filter((d) => {
      if (vegOnlyMode && d.dietary !== 'veg') return false;
      if (activeFilter === 'veg' && d.dietary !== 'veg') return false;
      if (activeFilter === 'non-veg' && d.dietary !== 'non-veg') return false;
      if (activeFilter === 'millet' && !d.isHealthyMillet) return false;
      if (activeFilter === 'under-199' && d.price > 199) return false;
      if (activeFilter === 'top-rated' && d.rating < 4.7) return false;
      if (activeFilter === 'express' && !d.expressDelivery) return false;

      if (debouncedQuery) {
        const hay = `${d.name} ${d.tagline} ${d.category} ${d.ingredients.join(' ')}`.toLowerCase();
        if (!hay.includes(debouncedQuery)) return false;
      }
      return true;
    });

    switch (sortBy) {
      case 'price-asc':
        list = list.toSorted((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list = list.toSorted((a, b) => b.price - a.price);
        break;
      case 'rating':
        list = list.toSorted((a, b) => b.rating - a.rating);
        break;
      case 'prep-time':
        list = list.toSorted((a, b) => a.prepTimeMins - b.prepTimeMins);
        break;
      default:
        break;
    }
    return list;
  }, [activeFilter, debouncedQuery, sortBy, vegOnlyMode]);

  const filterChips: { id: FilterChip; label: string }[] = [
    { id: 'all', label: 'All Dishes' },
    { id: 'veg', label: 'Pure Veg' },
    { id: 'non-veg', label: 'Non-Veg' },
    { id: 'millet', label: 'Healthy & Millet' },
    { id: 'under-199', label: 'Under ₹199' },
    { id: 'top-rated', label: 'Top Rated (4.7+)' },
    { id: 'express', label: 'Express Delivery' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-7">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold micro-tag text-[var(--brand-primary)] mb-1.5">
            Fresh Daily Kitchens
          </p>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)] m-0">
            Explore Homemade Menu
          </h1>
        </div>
        {vegOnlyMode && (
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--veg-bg)] text-[var(--veg-fg)] border border-[var(--veg-border)] text-xs font-bold">
            Veg-Only Preference Active
          </span>
        )}
      </div>

      {/* Search & Sort Controls */}
      <div className="rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <search className="flex-1">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (query.trim()) addRecentSearch(query.trim());
              }}
              className="relative"
            >
              <label htmlFor="menu-search" className="visually-hidden">
                Search homemade dishes, ingredients, or categories
              </label>
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)] pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                id="menu-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search dosa, thali, biryani, millet, rajma..."
                className="hb-input pl-10 pr-10"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </form>
          </search>

          <div className="flex items-center gap-2 shrink-0">
            <SlidersHorizontal className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
            <label htmlFor="menu-sort" className="text-xs font-semibold text-[var(--text-secondary)]">
              Sort:
            </label>
            <select
              id="menu-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="hb-input !w-auto !min-h-[44px] py-2 pr-8 text-sm cursor-pointer"
            >
              <option value="recommended">Recommended</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="prep-time">Fastest Prep Time</option>
            </select>
          </div>
        </div>

        {/* Recent Search Chips */}
        {recentSearches.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[var(--text-muted)] font-medium">Recent:</span>
            {recentSearches.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="px-2.5 py-1 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--bg-interactive)] text-[var(--text-secondary)] border border-[var(--border-subtle)] cursor-pointer"
              >
                {term}
              </button>
            ))}
            <button
              type="button"
              onClick={clearRecentSearches}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] underline ml-1 cursor-pointer"
            >
              Clear
            </button>
          </div>
        )}

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2" role="group" aria-label="Dietary and meal filters">
          {filterChips.map((chip) => {
            const active = activeFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveFilter(chip.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-ink)] border-[var(--brand-primary)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count */}
      <div className="text-xs font-medium text-[var(--text-muted)] tabular-nums" aria-live="polite">
        Showing {filteredDishes.length} homemade {filteredDishes.length === 1 ? 'dish' : 'dishes'}
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <DishCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredDishes.length === 0 ? (
        <EmptyState
          title="No homemade dishes match those filters"
          description="Try clearing your search term or switching back to All Dishes."
          actionLabel="Reset Filters"
          onAction={() => {
            setQuery('');
            setActiveFilter('all');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDishes.map((dish) => (
            <DishCard key={dish.id} dish={dish} />
          ))}
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Flame,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { getChefById } from '../data/chefs';
import { getDishById } from '../data/dishes';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useSimulatedAsync } from '../hooks/useSimulatedAsync';
import { useAppStore } from '../store/useAppStore';
import type { DishAddon, SpiceLevel } from '../types';
import { Button } from '../components/ui/Button';
import { DietaryBadge } from '../components/ui/DietaryBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { DetailSkeleton } from '../components/ui/Skeletons';

export default function DishDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dish = getDishById(id ?? '');
  const chef = dish ? getChefById(dish.chefId) : undefined;
  useDocumentTitle(dish ? dish.name : 'Dish Not Found');

  const isLoading = useSimulatedAsync(180, id);
  const addToCart = useAppStore((s) => s.addToCart);
  const setCartDrawerOpen = useAppStore((s) => s.setCartDrawerOpen);
  const favoriteDishIds = useAppStore((s) => s.favoriteDishIds);
  const toggleFavoriteDish = useAppStore((s) => s.toggleFavoriteDish);

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [spiceLevel, setSpiceLevel] = useState<SpiceLevel>('Medium');
  const [selectedAddons, setSelectedAddons] = useState<DishAddon[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [cookingNote, setCookingNote] = useState('');

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <DetailSkeleton />
      </div>
    );
  }

  if (!dish) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          title="Dish not found"
          description="This homemade special may be sold out or moved."
          actionLabel="Back to Menu"
          onAction={() => navigate('/menu')}
        />
      </div>
    );
  }

  const isFav = favoriteDishIds.includes(dish.id);
  const addonsTotal = selectedAddons.reduce((s, a) => s + a.price, 0);
  const unitTotal = dish.price + addonsTotal;

  const toggleAddon = (addon: DishAddon) => {
    setSelectedAddons((prev) =>
      prev.some((a) => a.id === addon.id)
        ? prev.filter((a) => a.id !== addon.id)
        : [...prev, addon]
    );
  };

  const handleAdd = (buyNow: boolean) => {
    addToCart({
      type: 'dish',
      dishId: dish.id,
      title: dish.name,
      subtitle:
        selectedAddons.length > 0
          ? `${dish.portionSize} + ${selectedAddons.map((a) => a.name).join(', ')}`
          : dish.portionSize,
      image: dish.image,
      dietary: dish.dietary,
      unitPrice: unitTotal,
      quantity,
      spiceLevel,
      selectedAddons,
      cookingNote: cookingNote.trim() || undefined,
      chefName: chef?.name,
    });
    if (buyNow) {
      navigate('/checkout/delivery');
    } else {
      setCartDrawerOpen(true);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      <Link
        to="/menu"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--brand-primary)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Menu
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative rounded-[var(--radius-outer)] overflow-hidden bg-[var(--bg-elevated)] border border-[var(--border-subtle)] aspect-square shadow-[var(--shadow-card)]">
            <img
              src={dish.gallery[selectedImageIdx] ?? dish.image}
              alt={dish.name}
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={() => toggleFavoriteDish(dish.id)}
              aria-pressed={isFav}
              aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
              className="absolute top-4 right-4 min-h-[44px] min-w-[44px] rounded-full glass-surface-heavy flex items-center justify-center cursor-pointer"
            >
              <Heart
                className={`h-5 w-5 ${isFav ? 'fill-[var(--nonveg-fg)] text-[var(--nonveg-fg)]' : 'text-[var(--text-primary)]'}`}
              />
            </button>
          </div>

          {dish.gallery.length > 1 && (
            <div className="flex gap-3">
              {dish.gallery.map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  aria-label={`View gallery image ${idx + 1}`}
                  className={`w-20 h-20 rounded-[var(--radius-inner)] overflow-hidden border-2 cursor-pointer transition-all ${
                    selectedImageIdx === idx
                      ? 'border-[var(--brand-primary)] scale-105'
                      : 'border-[var(--border-subtle)] opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Details & Customization */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <DietaryBadge dietary={dish.dietary} />
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-[var(--bg-subtle)] text-[var(--brand-primary)] tabular-nums">
                <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                {dish.rating} ({dish.reviewCount} reviews)
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)] tabular-nums">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {dish.prepTimeMins} mins fresh prep
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)] m-0">
              {dish.name}
            </h1>

            <div className="flex items-baseline gap-3 tabular-nums">
              <span className="text-3xl font-bold text-[var(--brand-primary)]">₹{unitTotal}</span>
              {dish.originalPrice && (
                <span className="text-base text-[var(--text-muted)] line-through">
                  ₹{dish.originalPrice}
                </span>
              )}
              <span className="text-xs text-[var(--text-muted)]">· {dish.portionSize}</span>
            </div>

            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed m-0">
              {dish.description}
            </p>
          </div>

          {/* Nutrition & Allergens */}
          <div className="grid grid-cols-3 gap-3 rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4 tabular-nums">
            <div>
              <p className="text-lg font-bold text-[var(--text-primary)] m-0">{dish.calories} kcal</p>
              <p className="text-xs text-[var(--text-muted)] m-0">Energy</p>
            </div>
            <div>
              <p className="text-lg font-bold text-[var(--veg-fg)] m-0">{dish.proteinGrams}g</p>
              <p className="text-xs text-[var(--text-muted)] m-0">Protein</p>
            </div>
            <div>
              <p className="text-xs font-bold text-[var(--text-primary)] m-0">Allergens</p>
              <p className="text-xs text-[var(--text-secondary)] m-0 truncate">
                {dish.allergens.join(', ')}
              </p>
            </div>
          </div>

          {/* Spice Selector */}
          <fieldset className="space-y-2 border-0 p-0 m-0">
            <legend className="text-sm font-semibold text-[var(--text-primary)] mb-2">
              Spice Preference
            </legend>
            <div className="grid grid-cols-3 gap-2.5">
              {(['Mild', 'Medium', 'Homestyle Spicy'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSpiceLevel(lvl)}
                  className={`min-h-[44px] px-3 rounded-[var(--radius-control)] border text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                    spiceLevel === lvl
                      ? 'bg-[var(--bg-subtle)] text-[var(--brand-primary)] border-[var(--brand-primary)]'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  {lvl}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Add-ons */}
          {dish.addons.length > 0 && (
            <fieldset className="space-y-2 border-0 p-0 m-0">
              <legend className="text-sm font-semibold text-[var(--text-primary)] mb-2">
                Homemade Accompaniments
              </legend>
              <div className="space-y-2">
                {dish.addons.map((addon) => {
                  const checked = selectedAddons.some((a) => a.id === addon.id);
                  return (
                    <label
                      key={addon.id}
                      className={`flex items-center justify-between p-3 rounded-[var(--radius-control)] border cursor-pointer ${
                        checked
                          ? 'bg-[var(--bg-subtle)] border-[var(--brand-primary)]'
                          : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 text-sm font-medium text-[var(--text-primary)]">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddon(addon)}
                          className="w-4 h-4 rounded"
                        />
                        {addon.name}
                      </span>
                      <span className="text-sm font-bold tabular-nums text-[var(--brand-primary)]">
                        +₹{addon.price}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}

          {/* Cooking Note */}
          <div className="space-y-1.5">
            <label htmlFor="cooking-note" className="text-sm font-semibold text-[var(--text-primary)]">
              Special Kitchen Note (Optional)
            </label>
            <input
              id="cooking-note"
              type="text"
              value={cookingNote}
              onChange={(e) => setCookingNote(e.target.value)}
              placeholder="e.g. Less oil, no raw onion, gentle spice for elders"
              className="hb-input"
            />
          </div>

          {/* Quantity & Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
            <div className="inline-flex items-center justify-between rounded-[var(--radius-control)] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-2 min-h-[52px]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="px-4 font-bold tabular-nums">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <Button
              variant="secondary"
              size="lg"
              className="flex-1"
              leftIcon={<ShoppingBag className="h-4 w-4" />}
              onClick={() => handleAdd(false)}
            >
              Add to Bag · ₹{unitTotal * quantity}
            </Button>

            <Button
              variant="primary"
              size="lg"
              className="flex-1"
              onClick={() => handleAdd(true)}
            >
              Buy Now
            </Button>
          </div>

          {/* Chef Card */}
          {chef && (
            <Link
              to={`/chefs/${chef.id}`}
              className="rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4 flex items-center justify-between gap-4 hover:border-[var(--brand-primary)] transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <img
                  src={chef.avatar}
                  alt={chef.name}
                  className="w-12 h-12 rounded-full object-cover border border-[var(--brand-primary)]"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[var(--brand-primary)] m-0">
                    Prepared by {chef.name}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] truncate m-0">
                    {chef.kitchenName} · {chef.hygieneScore}% Hygiene Score
                  </p>
                </div>
              </div>
              <ShieldCheck className="h-5 w-5 text-[var(--veg-fg)] shrink-0" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      {/* Ingredients & Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4 border-t border-[var(--border-subtle)]">
        <section className="space-y-3">
          <h2 className="text-xl font-display font-bold text-[var(--text-primary)] m-0">
            Clean Home Ingredients
          </h2>
          <div className="flex flex-wrap gap-2">
            {dish.ingredients.map((ing) => (
              <span
                key={ing}
                className="px-3 py-1.5 rounded-full text-xs font-medium bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
              >
                {ing}
              </span>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-display font-bold text-[var(--text-primary)] m-0">
            Verified Customer Reviews
          </h2>
          {dish.reviews.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] m-0">
              Freshly added to today&apos;s kitchen menu — be the first to review after your meal!
            </p>
          ) : (
            <div className="space-y-3">
              {dish.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                      {rev.author}
                      {rev.verifiedOrder && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-[var(--veg-fg)]" aria-label="Verified order" />
                      )}
                    </span>
                    <span className="text-[var(--brand-primary)] font-bold tabular-nums">
                      {rev.rating}★ · {rev.date}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] m-0">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

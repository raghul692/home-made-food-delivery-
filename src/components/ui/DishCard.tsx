import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Heart, Minus, Plus, Star, Zap } from 'lucide-react';
import type { Dish } from '../../types';
import { getChefById } from '../../data/chefs';
import { useAppStore } from '../../store/useAppStore';
import { DietaryBadge } from './DietaryBadge';
import { Button } from './Button';

interface DishCardProps {
  dish: Dish;
}

export function DishCard({ dish }: DishCardProps) {
  const chef = getChefById(dish.chefId);
  const cart = useAppStore((s) => s.cart);
  const addToCart = useAppStore((s) => s.addToCart);
  const updateCartQty = useAppStore((s) => s.updateCartQty);
  const favoriteDishIds = useAppStore((s) => s.favoriteDishIds);
  const toggleFavoriteDish = useAppStore((s) => s.toggleFavoriteDish);
  const reducedMotion = useAppStore((s) => s.preferences.reducedMotion);

  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });

  const isFavorite = favoriteDishIds.includes(dish.id);
  const existingItem = cart.find(
    (c) => c.type === 'dish' && c.dishId === dish.id && (!c.selectedAddons || c.selectedAddons.length === 0)
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 8,
      ry: (x - 0.5) * 8,
      gx: Math.round(x * 100),
      gy: Math.round(y * 100),
      hovered: true,
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });

  const handleQuickAdd = () => {
    addToCart({
      type: 'dish',
      dishId: dish.id,
      title: dish.name,
      subtitle: dish.portionSize,
      image: dish.image,
      dietary: dish.dietary,
      unitPrice: dish.price,
      quantity: 1,
      spiceLevel: 'Medium',
      chefName: chef?.name,
    });
  };

  return (
    <article
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      style={{
        transform: reducedMotion
          ? undefined
          : `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
      }}
      className="group relative rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4 flex flex-col gap-3.5 transition-transform duration-200 ease-out hover:border-[var(--border-strong)] shadow-[var(--shadow-card)] overflow-hidden"
    >
      {/* Subtle Specular Glare */}
      {!reducedMotion && tilt.hovered && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 opacity-30 transition-opacity duration-200"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255, 226, 175, 0.28), transparent 55%)`,
          }}
        />
      )}

      {/* Media Container (Concentric Inner Radius) */}
      <div className="relative overflow-hidden rounded-[var(--radius-inner)] bg-[var(--bg-subtle)] aspect-[4/3]">
        <Link to={`/dish/${dish.id}`} className="block w-full h-full">
          <img
            src={dish.image}
            alt={dish.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 ease-[var(--ease-reveal)] group-hover:scale-105"
          />
        </Link>

        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          <DietaryBadge dietary={dish.dietary} />
          {dish.expressDelivery && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-bold bg-[var(--glass-bg-heavy)] text-[var(--brand-primary)] border border-[var(--glass-border)] backdrop-blur-md">
              <Zap className="h-3 w-3" aria-hidden="true" />
              <span>Express</span>
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleFavoriteDish(dish.id)}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? `Remove ${dish.name} from favorites` : `Save ${dish.name} to favorites`}
          className="absolute top-2.5 right-2.5 min-h-[38px] min-w-[38px] rounded-full glass-surface-heavy flex items-center justify-center text-[var(--text-primary)] hover:scale-105 active:scale-95 transition-transform cursor-pointer z-20"
        >
          <Heart
            className={`h-4 w-4 ${
              isFavorite ? 'fill-[var(--nonveg-fg)] text-[var(--nonveg-fg)]' : ''
            }`}
          />
        </button>
      </div>

      {/* Metadata Row */}
      <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
        <Link
          to={`/chefs/${dish.chefId}`}
          className="font-medium hover:text-[var(--brand-primary)] truncate transition-colors"
        >
          By {chef?.name ?? 'Verified Home Chef'}
        </Link>
        <div className="flex items-center gap-2.5 shrink-0 tabular-nums">
          <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)]">
            <Star className="h-3.5 w-3.5 fill-[var(--brand-primary)] text-[var(--brand-primary)]" aria-hidden="true" />
            {dish.rating.toFixed(1)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            {dish.prepTimeMins}m
          </span>
        </div>
      </div>

      {/* Title & Tagline */}
      <div className="flex-1">
        <Link to={`/dish/${dish.id}`} className="block group/link">
          <h3 className="text-lg font-semibold text-[var(--text-primary)] group-hover/link:text-[var(--brand-primary)] transition-colors line-clamp-1 mb-1">
            {dish.name}
          </h3>
        </Link>
        <p className="text-sm text-[var(--text-secondary)] line-clamp-2 leading-snug m-0">
          {dish.tagline}
        </p>
      </div>

      {/* Price & Stepper Footer */}
      <div className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
        <div className="flex items-baseline gap-2 tabular-nums">
          <span className="text-lg font-bold text-[var(--text-primary)]">₹{dish.price}</span>
          {dish.originalPrice && (
            <span className="text-xs text-[var(--text-muted)] line-through">
              ₹{dish.originalPrice}
            </span>
          )}
        </div>

        {existingItem ? (
          <div
            className="inline-flex items-center rounded-[var(--radius-control)] bg-[var(--bg-subtle)] border border-[var(--brand-primary)] overflow-hidden"
            role="group"
            aria-label={`Quantity controls for ${dish.name}`}
          >
            <button
              type="button"
              onClick={() => updateCartQty(existingItem.cartItemId, -1)}
              aria-label={`Decrease ${dish.name} quantity`}
              className="min-h-[40px] min-w-[36px] inline-flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-interactive)] cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="px-2.5 text-sm font-bold tabular-nums text-[var(--text-primary)]">
              {existingItem.quantity}
            </span>
            <button
              type="button"
              onClick={() => updateCartQty(existingItem.cartItemId, 1)}
              aria-label={`Increase ${dish.name} quantity`}
              className="min-h-[40px] min-w-[36px] inline-flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-interactive)] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <Button
            variant="primary"
            size="sm"
            onClick={handleQuickAdd}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Add
          </Button>
        )}
      </div>
    </article>
  );
}

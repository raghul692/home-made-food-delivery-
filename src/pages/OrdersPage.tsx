import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, RotateCcw, Star } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAppStore } from '../store/useAppStore';
import { Button, LinkButton } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';

export default function OrdersPage() {
  useDocumentTitle('Your Orders');
  const navigate = useNavigate();

  const orders = useAppStore((s) => s.orders);
  const reorderPastOrder = useAppStore((s) => s.reorderPastOrder);
  const submitOrderReview = useAppStore((s) => s.submitOrderReview);

  const [reviewOrderId, setReviewOrderId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewOrderId) return;
    submitOrderReview(
      reviewOrderId,
      rating,
      comment.trim() || 'Fresh, warm, and genuinely homemade!'
    );
    setReviewOrderId(null);
    setComment('');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <p className="text-xs font-bold micro-tag text-[var(--brand-primary)] m-0">
          Meal Timeline
        </p>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)] m-0">
          Order History &amp; Live Tracking
        </h1>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          title="No homemade orders yet"
          description="Place your first order from a verified neighborhood kitchen."
          actionLabel="Explore Menu"
          onAction={() => navigate('/menu')}
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-[var(--radius-card)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-lg font-display font-bold text-[var(--text-primary)] tabular-nums m-0">
                      {order.id}
                    </h2>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase micro-tag ${
                        order.status === 'delivered'
                          ? 'bg-[var(--veg-bg)] text-[var(--veg-fg)] border border-[var(--veg-border)]'
                          : 'bg-[var(--bg-subtle)] text-[var(--brand-primary)] border border-[var(--brand-primary)]'
                      }`}
                    >
                      {order.status.replace(/-/g, ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] mt-1 mb-0 flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {new Date(order.createdAt).toLocaleString('en-IN')} · {order.paymentSummary}
                  </p>
                </div>

                <span className="text-xl font-bold tabular-nums text-[var(--brand-primary)]">
                  ₹{order.total}
                </span>
              </div>

              <div className="text-sm text-[var(--text-secondary)]">
                {order.items.map((it) => `${it.quantity}× ${it.title}`).join(', ')}
              </div>

              {order.userReview && (
                <div className="rounded-[var(--radius-inner)] bg-[var(--bg-subtle)] p-3 text-xs text-[var(--text-secondary)]">
                  <span className="font-bold text-[var(--brand-primary)]">
                    Your Rating: {order.userReview.rating}★
                  </span>{' '}
                  — &ldquo;{order.userReview.comment}&rdquo;
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[var(--border-subtle)]">
                <LinkButton to={`/orders/${order.id}/track`} variant="primary" size="sm">
                  {order.status === 'delivered' ? 'View Receipt & Details' : 'Track Live'}
                </LinkButton>
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                  onClick={() => reorderPastOrder(order.id)}
                >
                  1-Click Reorder
                </Button>
                {order.status === 'delivered' && !order.userReview && (
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Star className="h-3.5 w-3.5" />}
                    onClick={() => setReviewOrderId(order.id)}
                  >
                    Rate Meal
                  </Button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(reviewOrderId)}
        onClose={() => setReviewOrderId(null)}
        title="Rate Your Home Chef Meal"
      >
        <form onSubmit={handleReviewSubmit} className="space-y-4">
          <div className="flex items-center justify-center gap-2 py-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`Rate ${star} stars`}
                className="p-1.5 cursor-pointer"
              >
                <Star
                  className={`h-8 w-8 ${
                    star <= rating
                      ? 'fill-[var(--brand-primary)] text-[var(--brand-primary)]'
                      : 'text-[var(--text-muted)]'
                  }`}
                />
              </button>
            ))}
          </div>
          <div>
            <label htmlFor="order-review-comment" className="text-sm font-semibold text-[var(--text-primary)] block mb-1.5">
              Share feedback for the chef
            </label>
            <textarea
              id="order-review-comment"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="How were the flavors, spice balance, and packing?"
              className="hb-input !min-h-[96px]"
            />
          </div>
          <Button type="submit" variant="primary" fullWidth>
            Submit Review
          </Button>
        </form>
      </Modal>
    </div>
  );
}

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  AppPreferences,
  CartItem,
  Order,
  OrderStatusStep,
  SavedAddress,
  UserProfile,
} from '../types';
import { evaluateCoupon } from '../data/coupons';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}

interface CheckoutDraft {
  selectedAddressId: string;
  deliverySlot: string;
  paymentMethod: 'upi' | 'card' | 'cod';
}

interface AppState {
  // Auth & User
  user: UserProfile | null;
  hasSeenSplash: boolean;

  // Cart
  cart: CartItem[];
  isCartDrawerOpen: boolean;
  appliedCoupon: string | null;

  // Checkout & Addresses
  addresses: SavedAddress[];
  checkoutDraft: CheckoutDraft;

  // Orders
  orders: Order[];

  // Favorites & Discovery
  favoriteDishIds: string[];
  favoriteChefIds: string[];
  recentSearches: string[];

  // Preferences & Accessibility
  preferences: AppPreferences;

  // Transient UI
  toasts: ToastMessage[];

  // Actions
  markSplashSeen: () => void;
  signInDemo: () => void;
  signInUser: (profile: Omit<UserProfile, 'id'>) => void;
  continueAsGuest: () => void;
  signOut: () => void;

  setCartDrawerOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, 'cartItemId'>) => void;
  updateCartQty: (cartItemId: string, delta: number) => void;
  updateCartNote: (cartItemId: string, note: string) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => { valid: boolean; message: string };
  removeCoupon: () => void;

  addAddress: (address: Omit<SavedAddress, 'id'>) => SavedAddress;
  updateAddress: (address: SavedAddress) => void;
  deleteAddress: (id: string) => void;
  setCheckoutDraft: (patch: Partial<CheckoutDraft>) => void;

  placeOrder: (paymentSummary: string) => Order;
  advanceOrderStatus: (orderId: string) => void;
  submitOrderReview: (orderId: string, rating: number, comment: string) => void;
  reorderPastOrder: (orderId: string) => void;

  toggleFavoriteDish: (dishId: string) => void;
  toggleFavoriteChef: (chefId: string) => void;
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;

  updatePreferences: (patch: Partial<AppPreferences>) => void;
  resetAllDemoData: () => void;

  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const DEFAULT_PREFERENCES: AppPreferences = {
  theme: 'dark',
  fontScale: 'default',
  highContrast: false,
  reducedMotion: false,
  enhancedFocus: false,
  vegOnlyMode: false,
  notificationsEnabled: true,
  toastSoundEnabled: false,
  selectedLocation: 'Indiranagar, Bengaluru',
};

const DEFAULT_ADDRESSES: SavedAddress[] = [
  {
    id: 'addr-home',
    label: 'Home',
    fullName: 'Raghul Raja',
    email: 'raghul@homebites.in',
    phone: '9876543210',
    street: '42, 12th Main Road, HAL 2nd Stage',
    landmark: 'Near BDA Complex',
    pincode: '560038',
    city: 'Bengaluru',
  },
  {
    id: 'addr-work',
    label: 'Work',
    fullName: 'Raghul Raja',
    email: 'raghul@homebites.in',
    phone: '9876543210',
    street: 'Level 4, Prestige Tech Platina, Outer Ring Road',
    landmark: 'Opposite Kadubeesanahalli Gate',
    pincode: '560103',
    city: 'Bengaluru',
  },
];

const INITIAL_SAMPLE_ORDERS: Order[] = [
  {
    id: 'HB-2026-8419',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(),
    items: [
      {
        cartItemId: 'sample-1',
        type: 'dish',
        dishId: 'dish-south-thali',
        title: 'Royal South Indian Homestyle Thali',
        subtitle: '750g Full Thali (Serves 1–2)',
        image: '/assets/dishes/south-indian-thali.webp',
        dietary: 'veg',
        unitPrice: 299,
        quantity: 1,
        spiceLevel: 'Medium',
        chefName: 'Ananya Krishnan',
      },
      {
        cartItemId: 'sample-2',
        type: 'dish',
        dishId: 'dish-healthy-breakfast',
        title: 'Healthy Breakfast: Steamed Idli & Medu Vada',
        subtitle: '4 Idlis + 2 Vadas + 3 Dips',
        image: '/assets/dishes/homestyle-idli.webp',
        dietary: 'veg',
        unitPrice: 185,
        quantity: 1,
        spiceLevel: 'Mild',
        chefName: 'Ananya Krishnan',
      },
    ],
    address: DEFAULT_ADDRESSES[0],
    deliverySlot: 'Instant Delivery (25–35 mins)',
    paymentMethod: 'upi',
    paymentSummary: 'UPI (raghul@okaxis)',
    subtotal: 484,
    packagingFee: 15,
    deliveryFee: 40,
    gstAmount: 24,
    discountAmount: 97,
    couponCode: 'HOME20',
    total: 466,
    status: 'delivered',
    etaMinutes: 0,
    chefNote: 'Packed hot with freshly ground coconut chutney and extra curry leaves!',
  },
];

export const ORDER_STEPS: OrderStatusStep[] = [
  'confirmed',
  'preparing',
  'packed',
  'out-for-delivery',
  'delivered',
];

export function syncPreferencesToDom(prefs: AppPreferences) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', prefs.theme);
  root.setAttribute('data-font-scale', prefs.fontScale);
  root.setAttribute('data-contrast', prefs.highContrast ? 'high' : 'normal');
  root.setAttribute('data-reduced-motion', prefs.reducedMotion ? 'true' : 'false');
  root.setAttribute('data-focus-enhanced', prefs.enhancedFocus ? 'true' : 'false');
}

export function computeCartTotals(cart: CartItem[], couponCode: string | null) {
  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  if (cart.length === 0) {
    return {
      subtotal: 0,
      packagingFee: 0,
      deliveryFee: 0,
      gstAmount: 0,
      discountAmount: 0,
      total: 0,
      freeDeliveryThreshold: 499,
      couponEvaluation: null,
    };
  }
  const packagingFee = 15;
  const baseDeliveryFee = subtotal >= 499 ? 0 : 40;
  const gstAmount = Math.round(subtotal * 0.05);
  const evaluation = couponCode
    ? evaluateCoupon(couponCode, subtotal, baseDeliveryFee)
    : null;

  const deliveryFee = evaluation?.valid && evaluation.freeDelivery ? 0 : baseDeliveryFee;
  const discountAmount = evaluation?.valid ? evaluation.discount : 0;
  const total = Math.max(0, subtotal + packagingFee + deliveryFee + gstAmount - discountAmount);

  return {
    subtotal,
    packagingFee,
    deliveryFee,
    gstAmount,
    discountAmount,
    total,
    freeDeliveryThreshold: 499,
    couponEvaluation: evaluation,
  };
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      user: null,
      hasSeenSplash: false,
      cart: [
        {
          cartItemId: 'initial-thali',
          type: 'dish',
          dishId: 'dish-south-thali',
          title: 'Royal South Indian Homestyle Thali',
          subtitle: '750g Full Thali (Serves 1–2)',
          image: '/assets/dishes/south-indian-thali.webp',
          dietary: 'veg',
          unitPrice: 299,
          quantity: 1,
          spiceLevel: 'Medium',
          chefName: 'Ananya Krishnan',
        },
      ],
      isCartDrawerOpen: false,
      appliedCoupon: null,
      addresses: DEFAULT_ADDRESSES,
      checkoutDraft: {
        selectedAddressId: DEFAULT_ADDRESSES[0].id,
        deliverySlot: 'Instant Delivery (25–35 mins)',
        paymentMethod: 'upi',
      },
      orders: INITIAL_SAMPLE_ORDERS,
      favoriteDishIds: ['dish-south-thali', 'dish-hyderabadi-biryani'],
      favoriteChefIds: ['chef-ananya'],
      recentSearches: ['Masala Dosa', 'Millet Bowl', 'Biryani'],
      preferences: DEFAULT_PREFERENCES,
      toasts: [],

      markSplashSeen: () => set({ hasSeenSplash: true }),

      signInDemo: () => {
        set({
          user: {
            id: 'user-demo-1',
            name: 'Raghul Raja',
            email: 'raghul@homebites.in',
            phone: '9876543210',
            isGuest: false,
            rememberMe: true,
          },
        });
        get().pushToast({
          title: 'Welcome back, Raghul!',
          description: 'Signed in with 1-Click Demo Account.',
          variant: 'success',
        });
      },

      signInUser: (profile) => {
        set({
          user: {
            ...profile,
            id: `user-${Date.now()}`,
          },
        });
        get().pushToast({
          title: `Welcome, ${profile.name}!`,
          description: 'Your Home Bites kitchen session is ready.',
          variant: 'success',
        });
      },

      continueAsGuest: () => {
        set({
          user: {
            id: 'guest-session',
            name: 'Guest Foodie',
            email: 'guest@homebites.in',
            phone: '9000000000',
            isGuest: true,
            rememberMe: false,
          },
        });
        get().pushToast({
          title: 'Browsing as Guest',
          description: 'You can sign in anytime before or after ordering.',
          variant: 'info',
        });
      },

      signOut: () => {
        set({ user: null });
        get().pushToast({
          title: 'Signed out cleanly',
          description: 'Your local preferences and order history remain safe.',
          variant: 'info',
        });
      },

      setCartDrawerOpen: (open) => set({ isCartDrawerOpen: open }),

      addToCart: (item) => {
        const addonsKey = (item.selectedAddons ?? []).map((a) => a.id).sort().join(',');
        const signature = `${item.type}:${item.dishId ?? item.mealPlanId}:${item.spiceLevel ?? 'std'}:${addonsKey}:${item.subtitle}`;
        const existing = get().cart.find((c) => c.cartItemId === signature);

        if (existing) {
          set({
            cart: get().cart.map((c) =>
              c.cartItemId === signature ? { ...c, quantity: c.quantity + item.quantity } : c
            ),
          });
        } else {
          set({
            cart: [...get().cart, { ...item, cartItemId: signature }],
          });
        }
        get().pushToast({
          title: `Added ${item.title}`,
          description: 'Tap the cart bag to review or apply promo HOME20.',
          variant: 'success',
        });
      },

      updateCartQty: (cartItemId, delta) => {
        const nextCart = get()
          .cart.map((item) =>
            item.cartItemId === cartItemId ? { ...item, quantity: item.quantity + delta } : item
          )
          .filter((item) => item.quantity > 0);
        set({ cart: nextCart });
      },

      updateCartNote: (cartItemId, note) => {
        set({
          cart: get().cart.map((item) =>
            item.cartItemId === cartItemId ? { ...item, cookingNote: note } : item
          ),
        });
      },

      removeFromCart: (cartItemId) => {
        set({ cart: get().cart.filter((c) => c.cartItemId !== cartItemId) });
      },

      clearCart: () => set({ cart: [], appliedCoupon: null }),

      applyCoupon: (code) => {
        const totals = computeCartTotals(get().cart, null);
        const evalRes = evaluateCoupon(code, totals.subtotal, totals.deliveryFee);
        if (!evalRes.valid) {
          return { valid: false, message: evalRes.message };
        }
        set({ appliedCoupon: code.trim().toUpperCase() });
        get().pushToast({
          title: 'Promo applied!',
          description: evalRes.message,
          variant: 'success',
        });
        return { valid: true, message: evalRes.message };
      },

      removeCoupon: () => {
        set({ appliedCoupon: null });
        get().pushToast({ title: 'Promo code removed', variant: 'info' });
      },

      addAddress: (address) => {
        const created: SavedAddress = { ...address, id: `addr-${Date.now()}` };
        set((s) => ({
          addresses: [created, ...s.addresses],
          checkoutDraft: { ...s.checkoutDraft, selectedAddressId: created.id },
        }));
        return created;
      },

      updateAddress: (address) => {
        set((s) => ({
          addresses: s.addresses.map((a) => (a.id === address.id ? address : a)),
        }));
      },

      deleteAddress: (id) => {
        set((s) => {
          const remaining = s.addresses.filter((a) => a.id !== id);
          return {
            addresses: remaining,
            checkoutDraft: {
              ...s.checkoutDraft,
              selectedAddressId:
                s.checkoutDraft.selectedAddressId === id
                  ? remaining[0]?.id ?? ''
                  : s.checkoutDraft.selectedAddressId,
            },
          };
        });
      },

      setCheckoutDraft: (patch) =>
        set((s) => ({ checkoutDraft: { ...s.checkoutDraft, ...patch } })),

      placeOrder: (paymentSummary) => {
        const state = get();
        const totals = computeCartTotals(state.cart, state.appliedCoupon);
        const selectedAddr =
          state.addresses.find((a) => a.id === state.checkoutDraft.selectedAddressId) ??
          state.addresses[0] ??
          DEFAULT_ADDRESSES[0];

        const orderId = `HB-2026-${Math.floor(1000 + Math.random() * 9000)}`;
        const newOrder: Order = {
          id: orderId,
          createdAt: new Date().toISOString(),
          items: state.cart,
          address: selectedAddr,
          deliverySlot: state.checkoutDraft.deliverySlot,
          paymentMethod: state.checkoutDraft.paymentMethod,
          paymentSummary,
          subtotal: totals.subtotal,
          packagingFee: totals.packagingFee,
          deliveryFee: totals.deliveryFee,
          gstAmount: totals.gstAmount,
          discountAmount: totals.discountAmount,
          couponCode: totals.couponEvaluation?.valid ? state.appliedCoupon : null,
          total: totals.total,
          status: 'confirmed',
          etaMinutes: 32,
          chefNote:
            'Thank you! Freshly tempering spices in our home kitchen right now—zero preservatives, packed hot.',
        };

        set({
          orders: [newOrder, ...state.orders],
          cart: [],
          appliedCoupon: null,
          isCartDrawerOpen: false,
        });
        return newOrder;
      },

      advanceOrderStatus: (orderId) => {
        set((s) => ({
          orders: s.orders.map((order) => {
            if (order.id !== orderId) return order;
            const idx = ORDER_STEPS.indexOf(order.status);
            if (idx === -1 || idx >= ORDER_STEPS.length - 1) return order;
            const nextStatus = ORDER_STEPS[idx + 1];
            const etaMap: Record<OrderStatusStep, number> = {
              confirmed: 32,
              preparing: 22,
              packed: 14,
              'out-for-delivery': 7,
              delivered: 0,
            };
            return {
              ...order,
              status: nextStatus,
              etaMinutes: etaMap[nextStatus],
            };
          }),
        }));
      },

      submitOrderReview: (orderId, rating, comment) => {
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  userReview: {
                    rating,
                    comment,
                    submittedAt: new Date().toISOString(),
                  },
                }
              : o
          ),
        }));
        get().pushToast({
          title: 'Thank you for rating your home chef!',
          description: `${rating}★ review saved to your order history.`,
          variant: 'success',
        });
      },

      reorderPastOrder: (orderId) => {
        const order = get().orders.find((o) => o.id === orderId);
        if (!order) return;
        for (const item of order.items) {
          get().addToCart({
            type: item.type,
            dishId: item.dishId,
            mealPlanId: item.mealPlanId,
            title: item.title,
            subtitle: item.subtitle,
            image: item.image,
            dietary: item.dietary,
            unitPrice: item.unitPrice,
            quantity: item.quantity,
            spiceLevel: item.spiceLevel,
            selectedAddons: item.selectedAddons,
            cookingNote: item.cookingNote,
            chefName: item.chefName,
          });
        }
        set({ isCartDrawerOpen: true });
      },

      toggleFavoriteDish: (dishId) => {
        const exists = get().favoriteDishIds.includes(dishId);
        set({
          favoriteDishIds: exists
            ? get().favoriteDishIds.filter((id) => id !== dishId)
            : [...get().favoriteDishIds, dishId],
        });
      },

      toggleFavoriteChef: (chefId) => {
        const exists = get().favoriteChefIds.includes(chefId);
        set({
          favoriteChefIds: exists
            ? get().favoriteChefIds.filter((id) => id !== chefId)
            : [...get().favoriteChefIds, chefId],
        });
      },

      addRecentSearch: (query) => {
        const clean = query.trim();
        if (!clean) return;
        set((s) => ({
          recentSearches: [clean, ...s.recentSearches.filter((q) => q !== clean)].slice(0, 6),
        }));
      },

      clearRecentSearches: () => set({ recentSearches: [] }),

      updatePreferences: (patch) => {
        const next = { ...get().preferences, ...patch };
        syncPreferencesToDom(next);
        set({ preferences: next });
      },

      resetAllDemoData: () => {
        syncPreferencesToDom(DEFAULT_PREFERENCES);
        set({
          user: null,
          cart: [],
          appliedCoupon: null,
          addresses: DEFAULT_ADDRESSES,
          checkoutDraft: {
            selectedAddressId: DEFAULT_ADDRESSES[0].id,
            deliverySlot: 'Instant Delivery (25–35 mins)',
            paymentMethod: 'upi',
          },
          orders: INITIAL_SAMPLE_ORDERS,
          favoriteDishIds: ['dish-south-thali'],
          favoriteChefIds: ['chef-ananya'],
          recentSearches: ['Masala Dosa', 'Millet Bowl'],
          preferences: DEFAULT_PREFERENCES,
        });
        get().pushToast({
          title: 'Demo data restored',
          description: 'All local storage state has been reset to defaults.',
          variant: 'info',
        });
      },

      pushToast: (toast) => {
        const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        set((s) => ({ toasts: [...s.toasts.slice(-3), { ...toast, id }] }));
        if (typeof window !== 'undefined') {
          window.setTimeout(() => {
            get().dismissToast(id);
          }, 3600);
        }
      },

      dismissToast: (id) => {
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
      },
    }),
    {
      name: 'home-bites-state-v1',
      version: 1,
      partialize: (state) => ({
        user: state.user,
        hasSeenSplash: state.hasSeenSplash,
        cart: state.cart,
        appliedCoupon: state.appliedCoupon,
        addresses: state.addresses,
        checkoutDraft: state.checkoutDraft,
        orders: state.orders,
        favoriteDishIds: state.favoriteDishIds,
        favoriteChefIds: state.favoriteChefIds,
        recentSearches: state.recentSearches,
        preferences: state.preferences,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.preferences) {
          syncPreferencesToDom(state.preferences);
        }
      },
    }
  )
);

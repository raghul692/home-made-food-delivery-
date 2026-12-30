export type DietaryType = 'veg' | 'non-veg';
export type SpiceLevel = 'Mild' | 'Medium' | 'Homestyle Spicy';
export type DishCategory =
  | 'Thali & Meals'
  | 'Tiffin & Breakfast'
  | 'Biryani & Rice'
  | 'Curries & Rotis'
  | 'Healthy & Millet';

export interface DishAddon {
  id: string;
  name: string;
  price: number;
}

export interface DishReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
  verifiedOrder: boolean;
}

export interface Dish {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  originalPrice?: number;
  dietary: DietaryType;
  category: DishCategory;
  chefId: string;
  rating: number;
  reviewCount: number;
  prepTimeMins: number;
  calories: number;
  proteinGrams: number;
  portionSize: string;
  expressDelivery: boolean;
  isHealthyMillet: boolean;
  isFeatured: boolean;
  image: string;
  gallery: string[];
  allergens: string[];
  ingredients: string[];
  addons: DishAddon[];
  reviews: DishReview[];
}

export interface HomeChef {
  id: string;
  name: string;
  kitchenName: string;
  specialty: string;
  neighborhood: string;
  city: string;
  experienceYears: number;
  fssaiNumber: string;
  hygieneScore: number;
  rating: number;
  mealsServed: number;
  bio: string;
  story: string;
  avatar: string;
  kitchenPhotos: string[];
  badges: string[];
  signatureDishIds: string[];
}

export interface MealPlan {
  id: string;
  name: string;
  durationDays: 5 | 7 | 30;
  badge: string;
  description: string;
  basePricePerMeal: number;
  discountPercent: number;
  highlights: string[];
  sampleMenu: string[];
}

export interface CartItem {
  cartItemId: string;
  type: 'dish' | 'meal-plan';
  dishId?: string;
  mealPlanId?: string;
  title: string;
  subtitle: string;
  image: string;
  dietary: DietaryType;
  unitPrice: number;
  quantity: number;
  spiceLevel?: SpiceLevel;
  selectedAddons?: DishAddon[];
  cookingNote?: string;
  chefName?: string;
}

export interface SavedAddress {
  id: string;
  label: 'Home' | 'Work' | 'PG / Hostel' | 'Other';
  fullName: string;
  email: string;
  phone: string;
  street: string;
  landmark: string;
  pincode: string;
  city: string;
}

export type OrderStatusStep =
  | 'confirmed'
  | 'preparing'
  | 'packed'
  | 'out-for-delivery'
  | 'delivered';

export interface Order {
  id: string;
  createdAt: string;
  items: CartItem[];
  address: SavedAddress;
  deliverySlot: string;
  paymentMethod: 'upi' | 'card' | 'cod';
  paymentSummary: string;
  subtotal: number;
  packagingFee: number;
  deliveryFee: number;
  gstAmount: number;
  discountAmount: number;
  couponCode: string | null;
  total: number;
  status: OrderStatusStep;
  etaMinutes: number;
  chefNote: string;
  userReview?: {
    rating: number;
    comment: string;
    submittedAt: string;
  };
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  isGuest: boolean;
  rememberMe: boolean;
}

export interface AppPreferences {
  theme: 'dark' | 'light';
  fontScale: 'default' | 'large' | 'xl';
  highContrast: boolean;
  reducedMotion: boolean;
  enhancedFocus: boolean;
  vegOnlyMode: boolean;
  notificationsEnabled: boolean;
  toastSoundEnabled: boolean;
  selectedLocation: string;
}

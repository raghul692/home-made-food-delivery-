import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { MotionConfig } from 'framer-motion';
import { syncPreferencesToDom, useAppStore } from './store/useAppStore';
import { Navbar } from './components/layout/Navbar';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { CartDrawer } from './components/layout/CartDrawer';
import { Footer } from './components/layout/Footer';
import { SplashLoader } from './components/layout/SplashLoader';
import {
  ErrorBoundary,
  OfflineBanner,
  RouteProgress,
  ScrollToTopButton,
  ToastContainer,
} from './components/layout/SystemFeedback';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const MenuPage = lazy(() => import('./pages/MenuPage'));
const ChefsPage = lazy(() => import('./pages/ChefsPage'));
const ChefDetailPage = lazy(() => import('./pages/ChefDetailPage'));
const MealPlansPage = lazy(() => import('./pages/MealPlansPage'));
const DishDetailPage = lazy(() => import('./pages/DishDetailPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const DeliveryPage = lazy(() => import('./pages/DeliveryPage'));
const PaymentPage = lazy(() => import('./pages/PaymentPage'));
const OrderTrackingPage = lazy(() => import('./pages/OrderTrackingPage'));
const OrdersPage = lazy(() => import('./pages/OrdersPage'));
const FavoritesPage = lazy(() => import('./pages/FavoritesPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function ScrollReset() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function AppShell() {
  const preferences = useAppStore((s) => s.preferences);

  useEffect(() => {
    syncPreferencesToDom(preferences);
  }, [preferences]);

  useEffect(() => {
    if (
      preferences.reducedMotion ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [preferences.reducedMotion]);

  return (
    <MotionConfig reducedMotion={preferences.reducedMotion ? 'always' : 'user'}>
      <div className="grain-backdrop min-h-screen flex flex-col">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <SplashLoader />
        <RouteProgress />
        <OfflineBanner />
        <Navbar />
        <ScrollReset />

        <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
          <Suspense
            fallback={
              <div className="max-w-7xl mx-auto px-4 py-12 space-y-4">
                <div className="hb-skeleton h-10 w-64" />
                <div className="hb-skeleton h-72 w-full rounded-[var(--radius-outer)]" />
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/menu" element={<MenuPage />} />
              <Route path="/chefs" element={<ChefsPage />} />
              <Route path="/chefs/:id" element={<ChefDetailPage />} />
              <Route path="/meal-plans" element={<MealPlansPage />} />
              <Route path="/dish/:id" element={<DishDetailPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout/delivery" element={<DeliveryPage />} />
              <Route path="/checkout/payment" element={<PaymentPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/orders/:id/track" element={<OrderTrackingPage />} />
              <Route path="/favorites" element={<FavoritesPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>

        <Footer />
        <MobileBottomNav />
        <CartDrawer />
        <ToastContainer />
        <ScrollToTopButton />
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </ErrorBoundary>
  );
}

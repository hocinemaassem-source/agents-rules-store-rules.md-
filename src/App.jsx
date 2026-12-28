import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  BrowserRouter,
  HashRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate
} from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { Eye, Loader2 } from 'lucide-react';
import { StoreProvider, useStore } from './context/StoreContext';
import ToastContainer from './components/ToastContainer';
import { trackPageView } from './lib/pixels';
import { auth, isFirebaseConfigured } from './lib/firebase';
import {
  initNativeBridge,
  isAdminApkMode,
  registerAndroidBackButton,
  syncStatusBarForRoute
} from './lib/nativeBridge';

const AnnouncementBar = lazy(() => import('./components/AnnouncementBar'));
const Header = lazy(() => import('./components/Header'));
const Footer = lazy(() => import('./components/Footer'));
const CartDrawer = lazy(() => import('./components/CartDrawer'));
const CartCheckoutModal = lazy(() => import('./components/CartCheckoutModal'));
const DemoOrdersModal = lazy(() => import('./components/DemoOrdersModal'));
const HomePage = lazy(() => import('./pages/HomePage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const LandingPage = lazy(() => import('./pages/LandingPage'));

function PreviewBanner() {
  return (
    <div
      data-testid="preview-mode-bar"
      className="sticky top-0 z-50 bg-[#111827] text-[#FFFFFF] border-b border-[#D97706]/40 safe-top"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 min-h-[48px] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-[#FDE68A] min-w-0">
          <Eye className="w-4 h-4 text-[#F59E0B] shrink-0" />
          <span className="truncate">وضع معاينة الزبون</span>
        </div>

        <Link
          to="/admin"
          data-testid="return-to-admin-btn"
          className="min-h-[38px] px-3.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-[#FFFFFF] text-xs font-extrabold inline-flex items-center justify-center shrink-0 transition-colors"
        >
          العودة للإدارة ←
        </Link>
      </div>
    </div>
  );
}

function ProtectedPreviewRoute({ children }) {
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthReady(true);
      return undefined;
    }
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center gap-2 text-sm text-[#57534E]">
        <Loader2 className="w-5 h-5 animate-spin text-[#B45309]" />
        <span>جاري التحقق من صلاحية المعاينة...</span>
      </div>
    );
  }

  // Strictly require Firebase Auth when Firebase is configured
  if (isFirebaseConfigured && !user) {
    return <Navigate to="/admin" replace />;
  }

  return children;
}

function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast, storeSettings } = useStore();
  const pathnameRef = useRef(location.pathname);

  const apkMode = isAdminApkMode();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isPreviewRoute = location.pathname.startsWith('/preview');
  const isLandingRoute = location.pathname.startsWith('/p/');

  useEffect(() => {
    pathnameRef.current = location.pathname;
    syncStatusBarForRoute(location.pathname);
  }, [location.pathname]);

  useEffect(() => {
    initNativeBridge();
  }, []);

  useEffect(() => {
    return registerAndroidBackButton({
      getPathname: () => pathnameRef.current,
      navigate,
      showToast
    });
  }, [navigate, showToast]);

  useEffect(() => {
    if (!isAdminRoute && !isPreviewRoute && !isLandingRoute) {
      trackPageView();
    }
  }, [location.pathname, isAdminRoute, isPreviewRoute, isLandingRoute]);

  const showStoreChrome = !isAdminRoute && !isLandingRoute;

  const themeStyle = {
    '--ms-primary': storeSettings.primaryColor || '#D97706',
    '--ms-primary-text': storeSettings.primaryTextColor || '#FFFFFF',
    '--ms-bg': storeSettings.backgroundColor || '#F8F9FA',
    '--ms-hero-start': storeSettings.heroBgStart || '#111827',
    '--ms-hero-end': storeSettings.heroBgEnd || '#111827',
    '--ms-hero-text': storeSettings.heroTextColor || '#FFFFFF',
    '--ms-announce-bg': storeSettings.announcementBg || '#111827',
    '--ms-announce-text': storeSettings.announcementTextColor || '#FFFFFF'
  };

  return (
    <div
      style={{
        ...themeStyle,
        backgroundColor: showStoreChrome ? 'var(--ms-bg)' : '#F8F9FA'
      }}
      className="min-h-screen flex flex-col text-[#111827] overflow-x-hidden"
    >
      {isPreviewRoute && <PreviewBanner />}
      {showStoreChrome && (
        <Suspense fallback={null}>
          <AnnouncementBar />
          <Header />
        </Suspense>
      )}

      <main className="flex-1">
        <Suspense
          fallback={
            isLandingRoute ? (
              <div dir="rtl" className="min-h-screen bg-[#F8F9FA] px-3 sm:px-4 pt-4">
                <div className="max-w-lg mx-auto space-y-4 animate-pulse">
                  <div className="aspect-square rounded-3xl bg-[#E5E7EB]" />
                  <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-4 space-y-3">
                    <div className="h-4 bg-[#E5E7EB] rounded w-1/3" />
                    <div className="h-6 bg-[#E5E7EB] rounded w-5/6" />
                    <div className="h-7 bg-[#E5E7EB] rounded w-1/2" />
                  </div>
                  <div className="h-64 bg-[#FFFFFF] border border-[#E5E7EB] rounded-3xl" />
                </div>
              </div>
            ) : (
              <div className="py-16 text-center text-sm font-bold text-[#57534E]">
                جاري التحميل...
              </div>
            )
          }
        >
          <Routes>
            {apkMode ? (
              <Route path="/" element={<Navigate to="/admin" replace />} />
            ) : (
              <>
                <Route path="/" element={<HomePage />} />
                <Route path="/product/:id" element={<ProductDetailPage />} />
              </>
            )}

            <Route path="/p/:productId" element={<LandingPage />} />
            <Route path="/admin" element={<AdminPage />} />

            <Route
              path="/preview"
              element={
                <ProtectedPreviewRoute>
                  <HomePage />
                </ProtectedPreviewRoute>
              }
            />
            <Route
              path="/preview/product/:id"
              element={
                <ProtectedPreviewRoute>
                  <ProductDetailPage />
                </ProtectedPreviewRoute>
              }
            />

            <Route path="*" element={<Navigate to={apkMode ? '/admin' : '/'} replace />} />
          </Routes>
        </Suspense>
      </main>

      {showStoreChrome && (
        <Suspense fallback={null}>
          <Footer />
          <CartDrawer />
          <CartCheckoutModal />
          <DemoOrdersModal />
        </Suspense>
      )}
      <ToastContainer />
    </div>
  );
}

export default function App() {
  const RouterComponent = isAdminApkMode() ? HashRouter : BrowserRouter;

  return (
    <RouterComponent>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </RouterComponent>
  );
}

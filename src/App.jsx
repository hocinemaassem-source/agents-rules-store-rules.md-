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
import AnnouncementBar from './components/AnnouncementBar';
import Header from './components/Header';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import CartCheckoutModal from './components/CartCheckoutModal';
import DemoOrdersModal from './components/DemoOrdersModal';
import ToastContainer from './components/ToastContainer';
import HomePage from './pages/HomePage';
import ProductDetailPage from './pages/ProductDetailPage';
import { trackPageView } from './lib/pixels';
import { auth, isFirebaseConfigured } from './lib/firebase';
import {
  initNativeBridge,
  isAdminApkMode,
  registerAndroidBackButton,
  syncStatusBarForRoute
} from './lib/nativeBridge';

const AdminPage = lazy(() => import('./pages/AdminPage'));

function PreviewBanner() {
  return (
    <div
      data-testid="preview-mode-bar"
      className="sticky top-0 z-50 bg-[#1C1917] text-[#FFFFFF] border-b border-[#F59E0B]/40 safe-top"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 min-h-[48px] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-[#FDE68A] min-w-0">
          <Eye className="w-4 h-4 text-[#F59E0B] shrink-0" />
          <span className="truncate">وضع معاينة الزبون</span>
        </div>

        <Link
          to="/admin"
          data-testid="return-to-admin-btn"
          className="min-h-[38px] px-3.5 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-[#FFFFFF] text-xs font-extrabold inline-flex items-center justify-center shrink-0 transition-colors"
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
    if (!isAdminRoute && !isPreviewRoute) {
      trackPageView();
    }
  }, [location.pathname, isAdminRoute, isPreviewRoute]);

  const showStoreChrome = !isAdminRoute;

  const themeStyle = {
    '--ms-primary': storeSettings.primaryColor || '#B45309',
    '--ms-primary-text': storeSettings.primaryTextColor || '#FFFFFF',
    '--ms-bg': storeSettings.backgroundColor || '#F8F7F4',
    '--ms-hero-start': storeSettings.heroBgStart || '#272017',
    '--ms-hero-end': storeSettings.heroBgEnd || '#12100E',
    '--ms-hero-text': storeSettings.heroTextColor || '#FFFFFF',
    '--ms-announce-bg': storeSettings.announcementBg || '#1C1917',
    '--ms-announce-text': storeSettings.announcementTextColor || '#FFFFFF'
  };

  return (
    <div
      style={{
        ...themeStyle,
        backgroundColor: showStoreChrome ? 'var(--ms-bg)' : '#F8F7F4'
      }}
      className="min-h-screen flex flex-col text-[#1C1917] overflow-x-hidden"
    >
      {isPreviewRoute && <PreviewBanner />}
      {showStoreChrome && <AnnouncementBar />}
      {showStoreChrome && <Header />}

      <main className="flex-1">
        <Suspense
          fallback={
            <div className="py-16 text-center text-sm font-bold text-[#57534E]">
              جاري التحميل...
            </div>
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

      {showStoreChrome && <Footer />}
      {showStoreChrome && <CartDrawer />}
      {showStoreChrome && <CartCheckoutModal />}
      {showStoreChrome && <DemoOrdersModal />}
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

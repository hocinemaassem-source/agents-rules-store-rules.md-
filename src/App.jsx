import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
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

const AdminPage = lazy(() => import('./pages/AdminPage'));

function AppShell() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  useEffect(() => {
    if (!isAdminRoute) {
      trackPageView();
    }
  }, [location.pathname, isAdminRoute]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#1C1917] overflow-x-hidden">
      {!isAdminRoute && <AnnouncementBar />}
      {!isAdminRoute && <Header />}

      <main className="flex-1">
        <Suspense
          fallback={
            <div className="py-16 text-center text-sm font-bold text-[#57534E]">
              جاري التحميل...
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/product/:id" element={<ProductDetailPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>

      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <CartDrawer />}
      {!isAdminRoute && <CartCheckoutModal />}
      {!isAdminRoute && <DemoOrdersModal />}
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </BrowserRouter>
  );
}

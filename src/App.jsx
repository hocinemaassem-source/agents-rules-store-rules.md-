import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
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
import AdminPlaceholderPage from './pages/AdminPlaceholderPage';

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#1C1917] overflow-x-hidden">
          <AnnouncementBar />
          <Header />

          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/product/:id" element={<ProductDetailPage />} />
              <Route path="/admin" element={<AdminPlaceholderPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <Footer />
          <CartDrawer />
          <CartCheckoutModal />
          <DemoOrdersModal />
          <ToastContainer />
        </div>
      </StoreProvider>
    </BrowserRouter>
  );
}

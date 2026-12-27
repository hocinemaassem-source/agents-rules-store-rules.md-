import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ClipboardList, Search, ShoppingBag, X } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useStore } from '../context/StoreContext';

export default function Header() {
  const {
    cartCount,
    setIsCartOpen,
    setIsDemoOrdersOpen,
    searchQuery,
    setSearchQuery,
    isSearchOpen,
    setIsSearchOpen,
    storeSettings
  } = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const homePath = location.pathname.startsWith('/preview') ? '/preview' : '/';

  const handleSearchToggle = () => {
    const nextOpen = !isSearchOpen;
    setIsSearchOpen(nextOpen);
    if (nextOpen && location.pathname !== homePath) {
      navigate(homePath);
    }
  };

  const handleSearchInput = (e) => {
    setSearchQuery(e.target.value);
    if (location.pathname !== homePath) {
      navigate(homePath);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E5E7EB]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
        <Link to={homePath} className="flex items-center gap-2.5 min-w-0 group">
          <BrandLogo size={42} />
          <div className="min-w-0">
            <div className="text-sm sm:text-base font-extrabold tracking-tight text-[#111827] leading-tight truncate">
              {storeSettings?.headerBrandTitle || 'MAASSEM STORE'}
            </div>
            <div className="text-[11px] sm:text-xs font-semibold text-[#6B7280] leading-tight truncate">
              {storeSettings?.headerBrandSubtitle || 'متجر معصم • الجزائر'}
            </div>
          </div>
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSearchToggle}
            aria-label="البحث عن منتج"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] text-[#111827] hover:border-[#D97706]/60 hover:text-[#B45309] transition-colors"
          >
            {isSearchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => setIsDemoOrdersOpen(true)}
            aria-label="سجل طلباتي"
            className="min-h-[44px] px-2.5 sm:px-3 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] text-[#111827] hover:bg-[#F8F9FA] transition-colors text-xs sm:text-sm font-semibold"
          >
            <ClipboardList className="w-4 h-4 text-[#D97706]" />
            <span className="hidden sm:inline">طلباتي</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label="فتح سلة المشتريات"
            className="relative min-h-[44px] px-3 sm:px-3.5 inline-flex items-center justify-center gap-2 rounded-xl bg-[#111827] text-[#FFFFFF] hover:bg-[#1F2937] transition-colors text-xs sm:text-sm font-bold"
          >
            <ShoppingBag className="w-4 h-4 text-[#F59E0B]" />
            <span className="hidden sm:inline">السلة</span>
            <span
              style={{
                backgroundColor: 'var(--ms-primary, #D97706)',
                color: 'var(--ms-primary-text, #FFFFFF)'
              }}
              className="min-w-[22px] h-[22px] px-1.5 rounded-full text-xs font-extrabold inline-flex items-center justify-center"
            >
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {isSearchOpen && (
        <div className="border-t border-[#E8E5DF] bg-[#FFFFFF] px-3 sm:px-6 py-3">
          <div className="max-w-7xl mx-auto relative">
            <Search className="w-4 h-4 text-[#57534E] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={handleSearchInput}
              placeholder="ابحث عن ساعة، سماعات، باور بانك..."
              autoFocus
              className="w-full min-h-[44px] pr-10 pl-10 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm text-[#1C1917] placeholder:text-[#57534E] focus:outline-none focus:ring-2 focus:ring-[#B45309]/30 focus:border-[#B45309]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="مسح البحث"
                className="absolute left-2 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] inline-flex items-center justify-center text-[#57534E] hover:text-[#1C1917]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

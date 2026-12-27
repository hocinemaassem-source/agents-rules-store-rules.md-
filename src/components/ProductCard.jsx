import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, ShoppingBag, Star, Zap } from 'lucide-react';
import { buildNotifyMeWhatsAppUrl, formatDzd } from '../services/storeService';
import { useStore } from '../context/StoreContext';
import { handleProductImageError } from '../utils/fallbackImage';

export default function ProductCard({ product }) {
  const { addToCart, storeSettings } = useStore();
  const location = useLocation();
  const productPath = location.pathname.startsWith('/preview')
    ? `/preview/product/${product.id}`
    : `/product/${product.id}`;

  const isInStock = product.inStock !== false;
  const outOfStockLabel = product.availabilityLabel || 'نفدت الدفعة — قريباً';
  const notifyUrl = buildNotifyMeWhatsAppUrl(product, storeSettings?.whatsappNumber);

  return (
    <article className="group bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl overflow-hidden flex flex-col hover:shadow-md hover:border-[#D97706]/50 transition-all">
      <Link
        to={productPath}
        className="relative block bg-[#F3F4F6] aspect-square overflow-hidden"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          onError={(e) => handleProductImageError(e, product)}
          className={`w-full h-full object-contain p-3 sm:p-4 group-hover:scale-105 transition-transform duration-300 ${
            !isInStock ? 'opacity-95' : ''
          }`}
        />
        {product.discountPercent > 0 && (
          <span
            data-testid="discount-badge"
            style={{
              backgroundColor: 'var(--ms-primary, #D97706)',
              color: 'var(--ms-primary-text, #FFFFFF)'
            }}
            className="absolute top-2.5 right-2.5 px-2 py-1 rounded-lg text-[11px] font-extrabold shadow-sm"
          >
            -{product.discountPercent}%
          </span>
        )}
        {!isInStock ? (
          <span
            data-testid="out-of-stock-badge"
            className="absolute bottom-2.5 right-2.5 left-2.5 text-center px-2.5 py-1 rounded-lg bg-[#475569] text-[#FFFFFF] text-[10px] sm:text-[11px] font-extrabold shadow-sm"
          >
            {outOfStockLabel}
          </span>
        ) : (
          product.badge && (
            <span className="absolute top-2.5 left-2.5 px-2 py-1 rounded-lg bg-[#111827]/90 text-[#FDE68A] text-[10px] sm:text-[11px] font-bold backdrop-blur-sm">
              {product.badge}
            </span>
          )
        )}
      </Link>

      <div className="p-3 sm:p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-1 text-[11px] text-[#6B7280] mb-1.5">
          <span className="font-semibold truncate">{product.category}</span>
          <span className="inline-flex items-center gap-0.5 font-bold text-[#111827] shrink-0">
            <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
            {product.rating}
          </span>
        </div>

        <Link
          to={productPath}
          className="text-xs sm:text-sm font-bold text-[#111827] hover:text-[#B45309] transition-colors line-clamp-2 leading-snug mb-2.5 min-h-[2.4rem]"
        >
          {product.name}
        </Link>

        <div className="mt-auto">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mb-3">
            <span
              data-testid="product-price"
              className="text-sm sm:text-base font-extrabold text-[#111827]"
            >
              {formatDzd(product.price)}
            </span>
            {product.oldPrice > product.price && (
              <span className="text-[11px] sm:text-xs text-[#6B7280] line-through">
                {formatDzd(product.oldPrice)}
              </span>
            )}
          </div>

          {isInStock ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              <Link
                to={productPath}
                className="ms-primary-btn min-h-[44px] px-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors"
              >
                <Zap className="w-3.5 h-3.5 shrink-0" />
                <span>طلب سريع</span>
              </Link>
              <button
                type="button"
                onClick={() => addToCart(product)}
                className="min-h-[44px] px-2.5 rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] hover:bg-[#F3F4F6] text-[#111827] text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors"
              >
                <ShoppingBag className="w-3.5 h-3.5 shrink-0 text-[#D97706]" />
                <span>أضف للسلة</span>
              </button>
            </div>
          ) : (
            <a
              href={notifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="notify-me-btn"
              className="w-full min-h-[44px] px-2.5 rounded-xl bg-[#FFFBEB] hover:bg-[#FEF3C7] active:bg-[#FEF3C7] border border-[#D97706] text-[#B45309] text-[11px] sm:text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <Bell className="w-3.5 h-3.5 shrink-0 text-[#B45309]" />
              <span>أخبرني عند التوفر</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

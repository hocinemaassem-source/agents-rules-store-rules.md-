import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Star, Zap } from 'lucide-react';
import { formatDzd } from '../services/storeService';
import { useStore } from '../context/StoreContext';

export default function ProductCard({ product }) {
  const { addToCart } = useStore();
  const location = useLocation();
  const productPath = location.pathname.startsWith('/preview')
    ? `/preview/product/${product.id}`
    : `/product/${product.id}`;

  return (
    <article className="group bg-[#FFFFFF] border border-[#E8E5DF] rounded-2xl overflow-hidden flex flex-col hover:shadow-md hover:border-[#B45309]/35 transition-all">
      <Link
        to={productPath}
        className="relative block bg-[#EAE6DF] aspect-square overflow-hidden"
      >
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-contain p-3 sm:p-4 group-hover:scale-105 transition-transform duration-300"
        />
        {product.discountPercent > 0 && (
          <span
            style={{
              backgroundColor: 'var(--ms-primary, #B45309)',
              color: 'var(--ms-primary-text, #FFFFFF)'
            }}
            className="absolute top-2.5 right-2.5 px-2 py-1 rounded-lg text-[11px] font-extrabold shadow-sm"
          >
            -{product.discountPercent}%
          </span>
        )}
        {product.badge && (
          <span className="absolute top-2.5 left-2.5 px-2 py-1 rounded-lg bg-[#1C1917]/85 text-[#FDE68A] text-[10px] sm:text-[11px] font-bold backdrop-blur-sm">
            {product.badge}
          </span>
        )}
      </Link>

      <div className="p-3 sm:p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-1 text-[11px] text-[#57534E] mb-1.5">
          <span className="font-semibold truncate">{product.category}</span>
          <span className="inline-flex items-center gap-0.5 font-bold text-[#1C1917] shrink-0">
            <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
            {product.rating}
          </span>
        </div>

        <Link
          to={productPath}
          className="text-xs sm:text-sm font-bold text-[#1C1917] hover:text-[#B45309] transition-colors line-clamp-2 leading-snug mb-2.5 min-h-[2.4rem]"
        >
          {product.name}
        </Link>

        <div className="mt-auto">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mb-3">
            <span
              style={{ color: 'var(--ms-primary, #B45309)' }}
              className="text-sm sm:text-base font-extrabold"
            >
              {formatDzd(product.price)}
            </span>
            {product.oldPrice > product.price && (
              <span className="text-[11px] sm:text-xs text-[#57534E] line-through">
                {formatDzd(product.oldPrice)}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            <Link
              to={productPath}
              style={{
                backgroundColor: 'var(--ms-primary, #B45309)',
                color: 'var(--ms-primary-text, #FFFFFF)'
              }}
              className="min-h-[44px] px-2.5 rounded-xl hover:opacity-95 text-xs font-bold inline-flex items-center justify-center gap-1 transition-opacity"
            >
              <Zap className="w-3.5 h-3.5 shrink-0" />
              <span>طلب سريع</span>
            </Link>
            <button
              type="button"
              onClick={() => addToCart(product)}
              className="min-h-[44px] px-2.5 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] hover:bg-[#EAE6DF] text-[#1C1917] text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors"
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0 text-[#B45309]" />
              <span>أضف للسلة</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

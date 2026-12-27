import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatDzd } from '../services/storeService';

export default function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    setIsCartCheckoutOpen,
    updateCartQuantity,
    removeFromCart
  } = useStore();

  if (!isCartOpen) return null;

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    setIsCartCheckoutOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="سلة المشتريات">
      <div
        className="fixed inset-0 bg-[#1C1917]/55 backdrop-blur-xs"
        onClick={() => setIsCartOpen(false)}
      />

      <aside className="relative z-10 w-full max-w-md bg-[#FFFFFF] h-full shadow-2xl border-r border-[#E8E5DF] flex flex-col">
        <div className="px-4 py-4 border-b border-[#E8E5DF] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#B45309]" />
            <h2 className="text-base font-black text-[#1C1917]">سلة المشتريات ({cartCount})</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="إغلاق السلة"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl hover:bg-[#F8F7F4] text-[#57534E] hover:text-[#1C1917]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
              <div className="w-16 h-16 rounded-2xl bg-[#F8F7F4] border border-[#E8E5DF] flex items-center justify-center mb-3">
                <ShoppingBag className="w-8 h-8 text-[#57534E]" />
              </div>
              <p className="text-sm font-extrabold text-[#1C1917] mb-1">سلتك فارغة حالياً</p>
              <p className="text-xs text-[#57534E] mb-4">
                أضف منتجاتك المفضلة واستفد من التوصيل السريع لـ 69 ولاية.
              </p>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="min-h-[44px] px-5 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-[#FFFFFF] text-xs font-bold"
              >
                تصفح المنتجات
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.key}
                className="p-3 rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] flex gap-3 items-center"
              >
                <div className="w-20 h-20 rounded-xl bg-[#EAE6DF] shrink-0 p-1.5 flex items-center justify-center">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-xs sm:text-sm font-bold text-[#1C1917] line-clamp-2 leading-snug">
                    {item.name}
                  </h3>
                  {(item.color || item.size) && (
                    <p className="text-[11px] text-[#57534E] mt-0.5 truncate">
                      {[item.color, item.size].filter(Boolean).join(' • ')}
                    </p>
                  )}
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-extrabold text-[#B45309]">
                      {formatDzd(item.price * item.quantity)}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.key, -1)}
                        aria-label="إنقاص الكمية"
                        className="w-8 h-8 rounded-lg border border-[#E8E5DF] bg-[#F8F7F4] hover:bg-[#EAE6DF] inline-flex items-center justify-center text-[#1C1917]"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-extrabold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.key, 1)}
                        aria-label="زيادة الكمية"
                        className="w-8 h-8 rounded-lg border border-[#E8E5DF] bg-[#F8F7F4] hover:bg-[#EAE6DF] inline-flex items-center justify-center text-[#1C1917]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        aria-label="حذف المنتج"
                        className="w-8 h-8 rounded-lg text-red-600 hover:bg-red-50 inline-flex items-center justify-center mr-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-4 border-t border-[#E8E5DF] bg-[#F8F7F4] space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#57534E] font-semibold">المجموع الفرعي</span>
              <span className="text-base font-black text-[#1C1917]">{formatDzd(cartSubtotal)}</span>
            </div>
            <p className="text-[11px] text-[#57534E]">
              يحسب سعر التوصيل حسب الولاية (69 ولاية) في الخطوة التالية.
            </p>
            <button
              type="button"
              onClick={handleProceedToCheckout}
              className="w-full min-h-[48px] px-4 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-[#FFFFFF] text-sm font-extrabold transition-colors"
            >
              إتمام الطلب — الدفع عند الاستلام
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

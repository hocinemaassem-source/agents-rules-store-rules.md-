import React, { useState } from 'react';
import { ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import CodOrderForm from './CodOrderForm';
import OrderConfirmation from './OrderConfirmation';
import { formatDzd } from '../services/storeService';

export default function CartCheckoutModal() {
  const { cart, isCartCheckoutOpen, setIsCartCheckoutOpen, clearCart } = useStore();
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  if (!isCartCheckoutOpen) return null;

  const handleClose = () => {
    setIsCartCheckoutOpen(false);
    setConfirmedOrder(null);
  };

  const handleOrderCreated = (order) => {
    setConfirmedOrder(order);
    clearCart();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="إتمام طلب السلة"
    >
      <div className="fixed inset-0 bg-[#1C1917]/60 backdrop-blur-xs" onClick={handleClose} />

      <div className="relative z-10 w-full max-w-2xl bg-[#FFFFFF] rounded-2xl border border-[#E8E5DF] shadow-2xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-[#E8E5DF] flex items-center justify-between bg-[#FFFFFF]">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#B45309]" />
            <h2 className="text-base sm:text-lg font-black text-[#1C1917]">
              {confirmedOrder ? 'تم تأكيد الطلب' : 'إتمام طلب السلة — الدفع عند الاستلام'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="إغلاق نافذة الطلب"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl hover:bg-[#F8F7F4] text-[#57534E]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
          {confirmedOrder ? (
            <OrderConfirmation order={confirmedOrder} onReset={handleClose} />
          ) : (
            <>
              <div className="p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E8E5DF] space-y-2">
                <div className="text-xs font-extrabold text-[#57534E]">
                  المنتجات المختارة ({cart.length})
                </div>
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {cart.map((item) => (
                    <div key={item.key} className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                      <span className="font-bold text-[#1C1917] truncate">
                        {item.shortName || item.name} × {item.quantity}
                      </span>
                      <span className="font-extrabold text-[#B45309] shrink-0">
                        {formatDzd(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <CodOrderForm
                items={cart}
                onOrderCreated={handleOrderCreated}
                submitLabel="تأكيد طلب السلة — الدفع عند الاستلام"
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

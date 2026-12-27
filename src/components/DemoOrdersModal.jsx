import React, { useEffect, useState } from 'react';
import { AlertCircle, ClipboardList, Loader2, MessageCircle, RefreshCw, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppOrderUrl, formatDzd, getLocalOrders } from '../services/storeService';

export default function DemoOrdersModal() {
  const { isDemoOrdersOpen, setIsDemoOrdersOpen } = useStore();
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error

  const loadOrders = async () => {
    setStatus('loading');
    try {
      const list = await getLocalOrders();
      setOrders(list);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => {
    if (isDemoOrdersOpen) {
      loadOrders();
    }
  }, [isDemoOrdersOpen]);

  if (!isDemoOrdersOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="سجل طلباتي المحلية"
    >
      <div
        className="fixed inset-0 bg-[#1C1917]/60 backdrop-blur-xs"
        onClick={() => setIsDemoOrdersOpen(false)}
      />

      <div className="relative z-10 w-full max-w-xl bg-[#FFFFFF] rounded-2xl border border-[#E8E5DF] shadow-2xl max-h-[88vh] flex flex-col overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-[#E8E5DF] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-[#B45309]" />
            <h2 className="text-base sm:text-lg font-black text-[#1C1917]">سجل طلباتي (المرحلة التجريبية)</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsDemoOrdersOpen(false)}
            aria-label="إغلاق سجل الطلبات"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl hover:bg-[#F8F7F4] text-[#57534E]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto space-y-3">
          {status === 'loading' && (
            <div className="py-10 flex items-center justify-center gap-2 text-sm text-[#57534E]">
              <Loader2 className="w-5 h-5 animate-spin text-[#B45309]" />
              <span>جاري تحميل الطلبات المحفوظة...</span>
            </div>
          )}

          {status === 'error' && (
            <div className="py-8 text-center space-y-3">
              <AlertCircle className="w-8 h-8 text-red-600 mx-auto" />
              <p className="text-sm font-bold text-[#1C1917]">تعذر تحميل سجل الطلبات.</p>
              <button
                type="button"
                onClick={loadOrders}
                className="min-h-[44px] px-4 rounded-xl bg-[#B45309] text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-4 h-4" />
                <span>إعادة المحاولة</span>
              </button>
            </div>
          )}

          {status === 'ready' && orders.length === 0 && (
            <div className="py-10 text-center space-y-2">
              <ClipboardList className="w-10 h-10 text-[#57534E] mx-auto opacity-60" />
              <p className="text-sm font-extrabold text-[#1C1917]">لا توجد طلبات مسجلة بعد</p>
              <p className="text-xs text-[#57534E]">
                ستظهر طلباتك هنا فور تأكيد أي طلب من متجر معصم.
              </p>
            </div>
          )}

          {status === 'ready' &&
            orders.map((order) => (
              <div
                key={order.orderId}
                className="p-4 rounded-2xl border border-[#E8E5DF] bg-[#F8F7F4] space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-xs font-black text-[#B45309]" dir="ltr">
                    {order.orderId}
                  </span>
                  <span className="text-xs text-[#57534E]">
                    {new Date(order.createdAt).toLocaleDateString('ar-DZ')}
                  </span>
                </div>
                <div className="text-xs sm:text-sm font-bold text-[#1C1917]">
                  {order.customer.fullName} — {order.customer.wilayaCode} {order.customer.wilayaName}
                </div>
                <div className="text-xs text-[#57534E]">
                  {order.items.map((it) => `${it.name} × ${it.quantity}`).join(' • ')}
                </div>
                <div className="pt-2 border-t border-[#E8E5DF] flex items-center justify-between gap-2">
                  <span className="text-sm font-black text-[#B45309]">
                    {formatDzd(order.pricing.total)}
                  </span>
                  <a
                    href={buildWhatsAppOrderUrl(order)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[38px] px-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-[#FFFFFF] text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>تأكيد عبر واتساب</span>
                  </a>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

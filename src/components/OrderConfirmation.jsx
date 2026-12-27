import React from 'react';
import { CheckCircle2, MapPin, MessageCircle, Package, Phone, User } from 'lucide-react';
import { buildWhatsAppOrderUrl, formatDzd } from '../services/storeService';
import { useStore } from '../context/StoreContext';

export default function OrderConfirmation({ order, onReset }) {
  const { storeSettings } = useStore();
  const whatsappUrl = buildWhatsAppOrderUrl(order, storeSettings?.whatsappNumber);
  const deliveryLabel =
    order.deliveryType === 'desk' ? 'مكتب التوصيل (Stop Desk)' : 'توصيل للمنزل (Home Delivery)';

  return (
    <div className="bg-[#FFFFFF] border border-[#E8E5DF] rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="text-center space-y-2">
        <div className="w-14 h-14 rounded-full bg-[#059669]/10 text-[#059669] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="text-lg sm:text-xl font-black text-[#1C1917]">تم استلام طلبك بنجاح!</h3>
        <p className="text-xs sm:text-sm text-[#57534E]">
          شكراً لتسوقك من <strong className="text-[#1C1917]">متجر معصم</strong>. سيتصل بك فريقنا
          قريباً لتأكيد التوصيل.
        </p>
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFFBEB] border border-[#FDE68A] text-sm font-black text-[#B45309]">
          <span>رقم الطلب:</span>
          <span dir="ltr" data-testid="confirmed-order-id">
            {order.orderId}
          </span>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E8E5DF] space-y-2.5 text-xs sm:text-sm">
        <div className="flex items-center gap-2 text-[#1C1917]">
          <User className="w-4 h-4 text-[#B45309] shrink-0" />
          <span className="text-[#57534E]">الاسم:</span>
          <span className="font-bold">{order.customer.fullName}</span>
        </div>
        <div className="flex items-center gap-2 text-[#1C1917]">
          <Phone className="w-4 h-4 text-[#B45309] shrink-0" />
          <span className="text-[#57534E]">الهاتف:</span>
          <span className="font-bold" dir="ltr">
            {order.customer.phone}
          </span>
        </div>
        <div className="flex items-center gap-2 text-[#1C1917]">
          <MapPin className="w-4 h-4 text-[#B45309] shrink-0" />
          <span className="text-[#57534E]">العنوان:</span>
          <span className="font-bold">
            {order.customer.wilayaCode} - {order.customer.wilayaName} ({order.customer.commune})
          </span>
        </div>
        <div className="flex items-center gap-2 text-[#1C1917]">
          <Package className="w-4 h-4 text-[#B45309] shrink-0" />
          <span className="text-[#57534E]">التوصيل:</span>
          <span className="font-bold">{deliveryLabel}</span>
        </div>
      </div>

      <div className="space-y-2">
        <h4 className="text-xs font-extrabold text-[#57534E]">ملخص المنتجات</h4>
        <div className="divide-y divide-[#E8E5DF] border border-[#E8E5DF] rounded-xl overflow-hidden bg-[#FFFFFF]">
          {order.items.map((item, idx) => (
            <div key={`${item.id}-${idx}`} className="p-3 flex items-center justify-between gap-3 text-xs sm:text-sm">
              <div className="min-w-0">
                <div className="font-bold text-[#1C1917] truncate">{item.name}</div>
                <div className="text-[11px] text-[#57534E]">
                  {[item.color, item.size].filter(Boolean).join(' • ')} × {item.quantity}
                </div>
              </div>
              <span className="font-extrabold text-[#1C1917] shrink-0">
                {formatDzd(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E8E5DF] space-y-1.5 text-xs sm:text-sm">
        <div className="flex justify-between text-[#57534E]">
          <span>المجموع الفرعي</span>
          <span className="font-bold text-[#1C1917]">{formatDzd(order.pricing.subtotal)}</span>
        </div>
        <div className="flex justify-between text-[#57534E]">
          <span>التوصيل</span>
          <span className="font-bold text-[#1C1917]">{formatDzd(order.pricing.deliveryPrice)}</span>
        </div>
        {order.pricing.discountAmount > 0 && (
          <div className="flex justify-between text-[#059669] font-bold">
            <span>الخصم ({order.pricing.promoCode})</span>
            <span>-{formatDzd(order.pricing.discountAmount)}</span>
          </div>
        )}
        <div className="pt-2 border-t border-[#E8E5DF] flex justify-between font-black text-base">
          <span className="text-[#1C1917]">المجموع عند الاستلام</span>
          <span className="text-[#B45309]">{formatDzd(order.pricing.total)}</span>
        </div>
      </div>

      <div className="space-y-2.5">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="whatsapp-confirm-btn"
          className="w-full min-h-[50px] px-4 rounded-xl bg-[#059669] hover:bg-[#047857] text-[#FFFFFF] text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
        >
          <MessageCircle className="w-5 h-5" />
          <span>تأكيد أسرع عبر واتساب</span>
        </a>

        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="w-full min-h-[44px] px-4 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] hover:bg-[#EAE6DF] text-[#1C1917] text-xs sm:text-sm font-bold transition-colors"
          >
            متابعة التسوق
          </button>
        )}
      </div>
    </div>
  );
}

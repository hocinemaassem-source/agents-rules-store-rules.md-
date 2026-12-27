import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Clock,
  Home,
  Loader2,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  Tag,
  User
} from 'lucide-react';
import {
  createOrder,
  formatDzd,
  getCooldownRemainingMs,
  getWilayas,
  validateAlgerianPhone,
  validatePromoCode
} from '../services/storeService';
import { trackPurchase } from '../lib/pixels';
import { useStore } from '../context/StoreContext';

export default function CodOrderForm({
  items,
  onOrderCreated,
  submitLabel = 'تأكيد الطلب — الدفع عند الاستلام'
}) {
  const { showToast, storeSettings } = useStore();
  const [wilayas, setWilayas] = useState([]);
  const [wilayasStatus, setWilayasStatus] = useState('loading'); // loading | ready | error

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [wilayaCode, setWilayaCode] = useState('16');
  const [commune, setCommune] = useState('');
  const [deliveryType, setDeliveryType] = useState('desk'); // 'desk' | 'home'

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoFeedback, setPromoFeedback] = useState({ type: '', message: '' });

  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cooldownMs, setCooldownMs] = useState(() => getCooldownRemainingMs());

  const loadWilayas = async () => {
    setWilayasStatus('loading');
    try {
      const list = await getWilayas();
      setWilayas(list);
      setWilayasStatus('ready');
    } catch {
      setWilayasStatus('error');
    }
  };

  useEffect(() => {
    loadWilayas();
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCooldownMs(getCooldownRemainingMs());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const selectedWilaya = useMemo(
    () => wilayas.find((w) => w.code === wilayaCode) || wilayas[0] || null,
    [wilayas, wilayaCode]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0),
    [items]
  );

  const deliveryPrice = useMemo(() => {
    if (!selectedWilaya) return 0;
    return deliveryType === 'desk' ? selectedWilaya.desk_price : selectedWilaya.home_price;
  }, [selectedWilaya, deliveryType]);

  const discountAmount = useMemo(() => {
    if (!appliedPromo) return 0;
    return Math.round((subtotal * appliedPromo.discountPercent) / 100);
  }, [subtotal, appliedPromo]);

  const total = Math.max(0, subtotal + deliveryPrice - discountAmount);

  const handleApplyPromo = () => {
    const result = validatePromoCode(promoInput, storeSettings);
    if (!result.valid) {
      setAppliedPromo(null);
      setPromoFeedback({
        type: 'error',
        message: result.message || 'يرجى إدخال كود خصم.'
      });
      return;
    }
    setAppliedPromo(result.promo);
    setPromoFeedback({ type: 'success', message: result.message });
    showToast(`تم تفعيل كود الخصم ${result.promo.code} (-${result.promo.discountPercent}%)`, 'success');
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoInput('');
    setPromoFeedback({ type: '', message: '' });
  };

  const handlePhoneChange = (e) => {
    const digitsOnly = e.target.value.replace(/[^\d]/g, '').slice(0, 10);
    setPhone(digitsOnly);
    if (fieldErrors.phone && validateAlgerianPhone(digitsOnly)) {
      setFieldErrors((prev) => ({ ...prev, phone: '' }));
    }
  };

  const validateFields = () => {
    const errors = {};
    if (!fullName.trim() || fullName.trim().length < 3) {
      errors.fullName = 'يرجى إدخال الاسم واللقب (3 أحرف على الأقل).';
    }
    if (!validateAlgerianPhone(phone)) {
      errors.phone = 'رقم الهاتف غير صالح. يجب أن يتكون من 10 أرقام ويبدأ بـ 05 أو 06 أو 07.';
    }
    if (!selectedWilaya) {
      errors.wilaya = 'يرجى اختيار الولاية.';
    }
    if (!commune.trim() || commune.trim().length < 2) {
      errors.commune = 'يرجى إدخال اسم البلدية أو العنوان.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (items.length === 0) {
      setFormError('لا توجد منتجات في الطلب.');
      return;
    }

    if (!validateFields()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await createOrder({
        fullName,
        phone,
        wilayaCode: selectedWilaya.code,
        wilayaName: selectedWilaya.name_ar,
        commune,
        deliveryType,
        items,
        subtotal,
        deliveryPrice,
        discountAmount,
        promoCode: appliedPromo ? appliedPromo.code : null,
        total
      });
      trackPurchase(created);
      setCooldownMs(getCooldownRemainingMs());
      showToast(`تم تسجيل طلبك بنجاح! رقم الطلب: ${created.orderId}`, 'success');
      onOrderCreated(created);
    } catch (err) {
      setFormError(err.message || 'حدث خطأ أثناء تسجيل الطلب، يرجى المحاولة مجدداً.');
      setCooldownMs(getCooldownRemainingMs());
    } finally {
      setIsSubmitting(false);
    }
  };

  const cooldownSeconds = Math.ceil(cooldownMs / 1000);
  const cooldownMins = Math.floor(cooldownSeconds / 60);
  const cooldownSecs = cooldownSeconds % 60;

  if (wilayasStatus === 'loading') {
    return (
      <div className="p-6 rounded-2xl border border-[#E8E5DF] bg-[#FFFFFF] flex items-center justify-center gap-3 text-sm text-[#57534E]">
        <Loader2 className="w-5 h-5 animate-spin text-[#B45309]" />
        <span>جاري تحميل أسعار التوصيل لـ 69 ولاية...</span>
      </div>
    );
  }

  if (wilayasStatus === 'error') {
    return (
      <div className="p-6 rounded-2xl border border-red-200 bg-red-50 text-center space-y-3">
        <AlertCircle className="w-7 h-7 text-red-600 mx-auto" />
        <p className="text-sm font-bold text-red-800">تعذر تحميل قائمة الولايات وأسعار التوصيل.</p>
        <button
          type="button"
          onClick={loadWilayas}
          className="min-h-[44px] px-4 rounded-xl bg-[#B45309] text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-[#92400E]"
        >
          <RefreshCw className="w-4 h-4" />
          <span>إعادة المحاولة</span>
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {cooldownMs > 0 && (
        <div
          role="status"
          className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] flex items-start gap-2.5 text-xs sm:text-sm text-[#92400E]"
        >
          <Clock className="w-4 h-4 shrink-0 mt-0.5 text-[#B45309]" />
          <div className="leading-relaxed">
            <span className="font-bold">حماية ضد تكرار الطلبات:</span> لقد أرسلت طلباً للتو. يمكنك
            إرسال طلب جديد بعد{' '}
            <span className="font-extrabold" dir="ltr">
              {cooldownMins}:{String(cooldownSecs).padStart(2, '0')}
            </span>
            .
          </div>
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs sm:text-sm text-red-800 font-semibold"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
          <span>{formError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="cod-fullname" className="block text-xs font-bold text-[#1C1917] mb-1.5">
            الاسم واللقب <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-[#57534E] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="cod-fullname"
              name="fullName"
              type="text"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: '' }));
              }}
              placeholder="مثال: محمد أمين بن علي"
              className={`w-full min-h-[44px] pr-9 pl-3 rounded-xl border text-sm bg-[#F8F7F4] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#B45309]/25 ${
                fieldErrors.fullName ? 'border-red-500' : 'border-[#E8E5DF] focus:border-[#B45309]'
              }`}
            />
          </div>
          {fieldErrors.fullName && (
            <p className="mt-1 text-xs font-semibold text-red-600">{fieldErrors.fullName}</p>
          )}
        </div>

        <div>
          <label htmlFor="cod-phone" className="block text-xs font-bold text-[#1C1917] mb-1.5">
            رقم الهاتف الجزائري <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 text-[#57534E] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="cod-phone"
              name="phone"
              type="tel"
              inputMode="numeric"
              dir="ltr"
              value={phone}
              onChange={handlePhoneChange}
              placeholder="05 / 06 / 07 XX XX XX XX"
              className={`w-full min-h-[44px] pr-9 pl-3 rounded-xl border text-sm text-right bg-[#F8F7F4] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#B45309]/25 ${
                fieldErrors.phone ? 'border-red-500' : 'border-[#E8E5DF] focus:border-[#B45309]'
              }`}
            />
          </div>
          {fieldErrors.phone && (
            <p className="mt-1 text-xs font-semibold text-red-600">{fieldErrors.phone}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="cod-wilaya" className="block text-xs font-bold text-[#1C1917] mb-1.5">
            الولاية (69 ولاية) <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-[#57534E] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="cod-wilaya"
              name="wilaya"
              value={wilayaCode}
              onChange={(e) => setWilayaCode(e.target.value)}
              className="w-full min-h-[44px] pr-9 pl-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] focus:bg-[#FFFFFF] text-sm font-semibold text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#B45309]/25 focus:border-[#B45309]"
            >
              {wilayas.map((w) => (
                <option key={w.code} value={w.code}>
                  {w.code} - {w.name_ar}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="cod-commune" className="block text-xs font-bold text-[#1C1917] mb-1.5">
            البلدية / العنوان <span className="text-red-600">*</span>
          </label>
          <input
            id="cod-commune"
            name="commune"
            type="text"
            value={commune}
            onChange={(e) => {
              setCommune(e.target.value);
              if (fieldErrors.commune) setFieldErrors((p) => ({ ...p, commune: '' }));
            }}
            placeholder="مثال: باب الزوار، حي 5 جويلية"
            className={`w-full min-h-[44px] px-3 rounded-xl border text-sm bg-[#F8F7F4] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#B45309]/25 ${
              fieldErrors.commune ? 'border-red-500' : 'border-[#E8E5DF] focus:border-[#B45309]'
            }`}
          />
          {fieldErrors.commune && (
            <p className="mt-1 text-xs font-semibold text-red-600">{fieldErrors.commune}</p>
          )}
        </div>
      </div>

      <div>
        <span className="block text-xs font-bold text-[#1C1917] mb-2">طريقة التوصيل</span>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setDeliveryType('desk')}
            className={`min-h-[60px] p-3 rounded-xl border text-right transition-all flex flex-col justify-between ${
              deliveryType === 'desk'
                ? 'border-[#B45309] bg-[#FFFBEB] ring-1 ring-[#B45309]'
                : 'border-[#E8E5DF] bg-[#FFFFFF] hover:bg-[#F8F7F4]'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs sm:text-sm font-extrabold text-[#1C1917]">مكتب التوصيل</span>
              <Building2
                className={`w-4 h-4 shrink-0 ${
                  deliveryType === 'desk' ? 'text-[#B45309]' : 'text-[#57534E]'
                }`}
              />
            </div>
            <div className="flex items-center justify-between gap-1 mt-1">
              <span className="text-[11px] text-[#57534E]">Stop Desk</span>
              <span className="text-xs font-extrabold text-[#B45309]">
                {selectedWilaya ? formatDzd(selectedWilaya.desk_price) : '—'}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setDeliveryType('home')}
            className={`min-h-[60px] p-3 rounded-xl border text-right transition-all flex flex-col justify-between ${
              deliveryType === 'home'
                ? 'border-[#B45309] bg-[#FFFBEB] ring-1 ring-[#B45309]'
                : 'border-[#E8E5DF] bg-[#FFFFFF] hover:bg-[#F8F7F4]'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs sm:text-sm font-extrabold text-[#1C1917]">توصيل للمنزل</span>
              <Home
                className={`w-4 h-4 shrink-0 ${
                  deliveryType === 'home' ? 'text-[#B45309]' : 'text-[#57534E]'
                }`}
              />
            </div>
            <div className="flex items-center justify-between gap-1 mt-1">
              <span className="text-[11px] text-[#57534E]">باب المنزل</span>
              <span className="text-xs font-extrabold text-[#B45309]">
                {selectedWilaya ? formatDzd(selectedWilaya.home_price) : '—'}
              </span>
            </div>
          </button>
        </div>
      </div>

      {Boolean(storeSettings?.promoEnabled && storeSettings?.promoCode?.trim()) && (
        <div
          data-testid="checkout-promo-box"
          className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A]"
        >
          <label htmlFor="cod-promo" className="flex items-center gap-1.5 text-xs font-bold text-[#92400E] mb-2">
            <Tag className="w-3.5 h-3.5" />
            <span>
              هل لديك كود خصم؟ (استخدم {storeSettings.promoCode} لخصم{' '}
              {storeSettings.promoDiscountPercent}%)
            </span>
          </label>
          <div className="flex gap-2">
            <input
              id="cod-promo"
              type="text"
              dir="ltr"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
              placeholder={storeSettings.promoCode}
              disabled={Boolean(appliedPromo)}
              className="flex-1 min-h-[44px] px-3 rounded-xl border border-[#FDE68A] bg-[#FFFFFF] text-sm font-bold text-[#1C1917] uppercase tracking-wider focus:outline-none focus:border-[#B45309] disabled:opacity-70"
            />
            {appliedPromo ? (
              <button
                type="button"
                onClick={handleRemovePromo}
                className="min-h-[44px] px-4 rounded-xl border border-[#B45309] text-[#B45309] bg-[#FFFFFF] text-xs sm:text-sm font-bold hover:bg-[#FFFBEB]"
              >
                إزالة
              </button>
            ) : (
              <button
                type="button"
                onClick={handleApplyPromo}
                className="min-h-[44px] px-4 rounded-xl bg-[#1C1917] hover:bg-[#272017] text-[#FFFFFF] text-xs sm:text-sm font-bold transition-colors"
              >
                تطبيق
              </button>
            )}
          </div>
          {promoFeedback.message && (
            <p
              className={`mt-2 text-xs font-bold flex items-center gap-1 ${
                promoFeedback.type === 'success' ? 'text-[#059669]' : 'text-red-600'
              }`}
            >
              {promoFeedback.type === 'success' ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{promoFeedback.message}</span>
            </p>
          )}
        </div>
      )}

      <div className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E8E5DF] space-y-2 text-sm">
        <div className="flex items-center justify-between text-[#57534E]">
          <span>المجموع الفرعي</span>
          <span className="font-bold text-[#1C1917]" data-testid="summary-subtotal">
            {formatDzd(subtotal)}
          </span>
        </div>
        <div className="flex items-center justify-between text-[#57534E]">
          <span>
            سعر التوصيل ({selectedWilaya ? `${selectedWilaya.code} ${selectedWilaya.name_ar}` : ''} •{' '}
            {deliveryType === 'desk' ? 'مكتب' : 'منزل'})
          </span>
          <span className="font-bold text-[#1C1917]" data-testid="summary-delivery">
            {formatDzd(deliveryPrice)}
          </span>
        </div>
        {discountAmount > 0 && (
          <div className="flex items-center justify-between text-[#059669] font-bold">
            <span>الخصم ({appliedPromo?.code})</span>
            <span data-testid="summary-discount">-{formatDzd(discountAmount)}</span>
          </div>
        )}
        <div className="pt-2.5 border-t border-[#E8E5DF] flex items-center justify-between">
          <span className="font-extrabold text-[#1C1917]">المجموع النهائي للدفع</span>
          <span
            style={{ color: 'var(--ms-primary, #B45309)' }}
            className="text-lg font-black"
            data-testid="summary-total"
          >
            {formatDzd(total)}
          </span>
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting || cooldownMs > 0}
        style={{
          backgroundColor: 'var(--ms-primary, #B45309)',
          color: 'var(--ms-primary-text, #FFFFFF)'
        }}
        className="w-full min-h-[52px] px-5 rounded-xl hover:opacity-95 disabled:opacity-60 disabled:cursor-not-allowed text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2 shadow-sm transition-opacity"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>جاري تأكيد الطلب...</span>
          </>
        ) : (
          <>
            <ShieldCheck className="w-5 h-5" />
            <span>{submitLabel}</span>
          </>
        )}
      </button>
    </form>
  );
}

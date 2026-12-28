import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Home,
  Loader2,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  PlayCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  User
} from 'lucide-react';
import {
  buildGeneralWhatsAppUrl,
  createOrder,
  formatDzd,
  getCachedWilayas,
  getCooldownRemainingMs,
  getProductById,
  getWilayas,
  validateAlgerianPhone
} from '../services/storeService';
import {
  ensureLandingPixelsInitialized,
  trackLandingInitiateCheckout,
  trackLandingPageViewAndContent,
  trackLandingPurchaseOnce
} from '../lib/pixels';
import { useStore } from '../context/StoreContext';
import {
  handleProductImageError,
  optimizeCloudinaryUrl
} from '../utils/fallbackImage';

function getEmbedVideoInfo(rawUrl) {
  const url = String(rawUrl || '').trim();
  if (!url) return null;

  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url)) {
    return { type: 'video', src: url };
  }

  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i
  );
  if (ytMatch) {
    return {
      type: 'iframe',
      src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0&modestbranding=1`
    };
  }

  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeoMatch) {
    return {
      type: 'iframe',
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}`
    };
  }

  return { type: 'link', src: url };
}

export default function LandingPage() {
  const { productId } = useParams();
  const { showToast, storeSettings } = useStore();

  const [product, setProduct] = useState(null);
  const [productStatus, setProductStatus] = useState('loading'); // loading | ready | not_found | error

  // 0ms instant 69-wilaya shipping rates from localStorage SWR cache (refreshed in parallel below)
  const [wilayas, setWilayas] = useState(() => getCachedWilayas());
  const [wilayasStatus, setWilayasStatus] = useState('ready');

  // Gallery & Selection State
  const galleryRef = useRef(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedBundleId, setSelectedBundleId] = useState('single');

  // COD Form State
  const orderFormRef = useRef(null);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [wilayaCode, setWilayaCode] = useState('16');
  const [commune, setCommune] = useState('');
  const [deliveryType, setDeliveryType] = useState('home'); // 'home' | 'desk'
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cooldownMs, setCooldownMs] = useState(() => getCooldownRemainingMs());
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  // Pixel Duplicate-Event Guards
  const viewTrackedProductIdRef = useRef('');
  const initiateCheckoutTrackedRef = useRef(false);

  // FAQ Accordion & Deferred Video State
  const [openFaqId, setOpenFaqId] = useState(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  const loadWilayas = async () => {
    try {
      const list = await getWilayas();
      if (Array.isArray(list) && list.length > 0) {
        setWilayas(list);
      }
      setWilayasStatus('ready');
    } catch {
      if (wilayas.length === 0) {
        setWilayasStatus('error');
      }
    }
  };

  const loadProduct = async () => {
    setProductStatus('loading');
    setIsVideoPlaying(false);
    try {
      const [found, freshWilayas] = await Promise.all([
        getProductById(productId),
        getWilayas().catch(() => null)
      ]);

      if (Array.isArray(freshWilayas) && freshWilayas.length > 0) {
        setWilayas(freshWilayas);
        setWilayasStatus('ready');
      }

      if (!found) {
        setProductStatus('not_found');
        return;
      }
      setProduct(found);
      setSelectedColor(found.variants?.colors?.[0] || '');
      setSelectedSize(found.variants?.sizes?.[0] || '');
      setSelectedBundleId('single');
      setActiveSlide(0);
      setConfirmedOrder(null);
      setProductStatus('ready');
      if (found.landingPageEnabled && viewTrackedProductIdRef.current !== found.id) {
        viewTrackedProductIdRef.current = found.id;
        trackLandingPageViewAndContent(found, storeSettings);
      }
    } catch {
      setProductStatus('error');
    }
  };

  useEffect(() => {
    ensureLandingPixelsInitialized(storeSettings);
  }, [storeSettings?.metaPixelId, storeSettings?.tiktokPixelId]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    loadProduct();
  }, [productId]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCooldownMs(getCooldownRemainingMs());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Hide sticky bottom CTA automatically when order form is visible on screen
  useEffect(() => {
    if (productStatus !== 'ready' || !product?.landingPageEnabled || confirmedOrder) {
      return undefined;
    }
    const target = orderFormRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsFormVisible(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.12 }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [productStatus, product?.landingPageEnabled, confirmedOrder]);

  const bundleOptions = useMemo(() => {
    if (!product) return [];
    const customBundles = Array.isArray(product.landingBundles)
      ? product.landingBundles.filter((b) => b && (b.label || Number(b.price) > 0))
      : [];
    if (customBundles.length === 0) return [];

    return [
      {
        id: 'single',
        label: 'قطعة واحدة (العرض العادي)',
        quantity: 1,
        price: Number(product.price) || 0,
        freeShipping: false,
        badge: ''
      },
      ...customBundles.map((b, idx) => ({
        id: String(b.id || `bundle-${idx + 1}`),
        label: b.label || `${b.quantity || 2} قطع`,
        quantity: Math.max(1, Number(b.quantity) || 1),
        price: Math.max(0, Number(b.price) || 0),
        freeShipping: Boolean(b.freeShipping),
        badge: String(b.badge || '').trim()
      }))
    ];
  }, [product]);

  const activeBundle = useMemo(() => {
    if (bundleOptions.length === 0) return null;
    return bundleOptions.find((b) => b.id === selectedBundleId) || bundleOptions[0];
  }, [bundleOptions, selectedBundleId]);

  const selectedWilaya = useMemo(
    () => wilayas.find((w) => w.code === wilayaCode) || wilayas[0] || null,
    [wilayas, wilayaCode]
  );

  const itemQuantity = activeBundle ? activeBundle.quantity : 1;
  const subtotal = activeBundle ? activeBundle.price : Number(product?.price) || 0;
  const isFreeShipping = Boolean(activeBundle?.freeShipping);

  const rawDeliveryPrice = useMemo(() => {
    if (!selectedWilaya) return 0;
    return deliveryType === 'desk'
      ? Number(selectedWilaya.desk_price) || 0
      : Number(selectedWilaya.home_price) || 0;
  }, [selectedWilaya, deliveryType]);

  const deliveryPrice = isFreeShipping ? 0 : rawDeliveryPrice;
  const total = Math.max(0, subtotal + deliveryPrice);

  const handleGalleryScroll = () => {
    const el = galleryRef.current;
    if (!el || !el.clientWidth) return;
    const rawIdx = Math.round(Math.abs(el.scrollLeft) / el.clientWidth);
    const maxIdx = Math.max(0, (product?.images?.length || 1) - 1);
    setActiveSlide(Math.min(maxIdx, Math.max(0, rawIdx)));
  };

  const scrollToSlide = (idx) => {
    const el = galleryRef.current;
    if (!el) return;
    setActiveSlide(idx);
    const child = el.children[idx];
    if (child && typeof child.scrollIntoView === 'function') {
      child.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
    }
  };

  const scrollToOrderForm = () => {
    orderFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const fireInitiateCheckoutOnce = () => {
    if (initiateCheckoutTrackedRef.current || !product) return;
    const sessionKey = `maassem_lp_ic_${product.id}`;
    try {
      if (typeof window !== 'undefined' && window.sessionStorage?.getItem(sessionKey) === '1') {
        initiateCheckoutTrackedRef.current = true;
        return;
      }
      if (typeof window !== 'undefined' && window.sessionStorage) {
        window.sessionStorage.setItem(sessionKey, '1');
      }
    } catch {
      // Ignore storage errors in restricted webviews
    }
    initiateCheckoutTrackedRef.current = true;
    trackLandingInitiateCheckout(product, total || subtotal, storeSettings);
  };

  const handlePhoneChange = (e) => {
    const digitsOnly = e.target.value.replace(/[^\d]/g, '').slice(0, 10);
    if (digitsOnly.length > 0) {
      fireInitiateCheckoutOnce();
    }
    setPhone(digitsOnly);
    if (fieldErrors.phone && validateAlgerianPhone(digitsOnly)) {
      setFieldErrors((prev) => ({ ...prev, phone: '' }));
    }
  };

  const validateFields = () => {
    const errors = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      errors.fullName = 'يرجى إدخال الاسم الكامل.';
    }
    if (!validateAlgerianPhone(phone)) {
      errors.phone =
        'رقم الهاتف غير صحيح. يجب أن يتكون من 10 أرقام ويبدأ بـ 05 أو 06 أو 07.';
    }
    if (!selectedWilaya) {
      errors.wilaya = 'يرجى اختيار الولاية.';
    }
    if (!commune.trim() || commune.trim().length < 2) {
      errors.commune = 'يرجى إدخال اسم البلدية.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setFormError('');

    if (!validateFields()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const unitPrice = itemQuantity > 0 ? Math.round(subtotal / itemQuantity) : subtotal;
      const itemLabel = activeBundle && activeBundle.id !== 'single'
        ? `${product.name} — ${activeBundle.label}`
        : product.name;

      const created = await createOrder({
        source: 'landing_page',
        fullName: fullName.trim(),
        phone,
        wilayaCode: selectedWilaya.code,
        wilayaName: selectedWilaya.name_ar,
        commune: commune.trim(),
        deliveryType,
        items: [
          {
            id: product.id,
            name: itemLabel,
            shortName: product.shortName || product.name,
            price: unitPrice,
            image: product.image,
            color: selectedColor,
            size: selectedSize,
            quantity: itemQuantity
          }
        ],
        subtotal,
        deliveryPrice,
        discountAmount: 0,
        promoCode: null,
        total
      });

      trackLandingPurchaseOnce(created, storeSettings);
      setCooldownMs(getCooldownRemainingMs());
      setConfirmedOrder(created);
      showToast(`تم تسجيل طلبك بنجاح! رقم الطلبية: ${created.orderId}`, 'success');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setFormError(err?.message || 'حدث خطأ أثناء تأكيد الطلب، يرجى المحاولة مرة أخرى.');
      setCooldownMs(getCooldownRemainingMs());
    } finally {
      setIsSubmitting(false);
    }
  };

  // Instant RTL Skeleton Loader while single Firestore product doc is fetched
  if (productStatus === 'loading') {
    return (
      <div dir="rtl" className="min-h-screen bg-[#F8F9FA] px-3 sm:px-4 pt-3 sm:pt-5 pb-12">
        <div className="w-full max-w-lg mx-auto space-y-4 animate-pulse">
          <div className="aspect-square rounded-3xl bg-[#E5E7EB]" />
          <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-4 space-y-3">
            <div className="h-5 bg-[#E5E7EB] rounded-lg w-2/5" />
            <div className="h-6 bg-[#E5E7EB] rounded-lg w-5/6" />
            <div className="h-8 bg-[#E5E7EB] rounded-lg w-1/2" />
          </div>
          <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-3xl p-4 space-y-3">
            <div className="h-5 bg-[#E5E7EB] rounded-lg w-1/2 mx-auto" />
            <div className="h-11 bg-[#F3F4F6] rounded-xl w-full" />
            <div className="h-11 bg-[#F3F4F6] rounded-xl w-full" />
            <div className="grid grid-cols-2 gap-2.5">
              <div className="h-11 bg-[#F3F4F6] rounded-xl" />
              <div className="h-11 bg-[#F3F4F6] rounded-xl" />
            </div>
            <div className="h-14 bg-[#2563EB]/20 rounded-2xl w-full" />
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (productStatus === 'error') {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-6 text-center space-y-4">
          <AlertCircle className="w-10 h-10 text-red-600 mx-auto" />
          <h1 className="text-lg font-black text-[#111827]">تعذر تحميل العرض حالياً</h1>
          <p className="text-xs sm:text-sm text-[#6B7280]">
            يرجى التحقق من اتصال الإنترنت والمحاولة مجدداً.
          </p>
          <button
            type="button"
            onClick={loadProduct}
            className="min-h-[44px] px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFFFF] text-sm font-extrabold inline-flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span>إعادة المحاولة</span>
          </button>
        </div>
      </div>
    );
  }

  // Not found state
  if (productStatus === 'not_found' || !product) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-6 text-center space-y-4">
          <Package className="w-10 h-10 text-[#6B7280] mx-auto" />
          <h1 className="text-xl font-black text-[#111827]">عذراً، هذا المنتج غير موجود</h1>
          <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
            ربما انتهى هذا العرض أو تم تعديل الرابط. يمكنك تصفح باقي العروض المتوفرة في متجر معصم.
          </p>
          <Link
            to="/"
            className="min-h-[44px] px-6 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFFFF] text-sm font-extrabold inline-flex items-center justify-center"
          >
            العودة إلى المتجر
          </Link>
        </div>
      </div>
    );
  }

  // Redirect smoothly to regular product page when landing page is not enabled
  if (product.landingPageEnabled !== true) {
    return <Navigate to={`/product/${product.id}`} replace />;
  }

  // Dedicated Thank You Screen (شاشة الشكر)
  if (confirmedOrder) {
    const deliveryLabel =
      confirmedOrder.deliveryType === 'desk'
        ? 'مكتب التوصيل (Stop Desk)'
        : 'توصيل للمنزل';

    return (
      <div
        dir="rtl"
        className="min-h-screen bg-[#F8F9FA] py-8 px-3 sm:px-4 flex items-start justify-center"
      >
        <div
          data-testid="landing-thank-you"
          className="w-full max-w-lg bg-[#FFFFFF] border border-[#E5E7EB] rounded-3xl p-5 sm:p-7 shadow-sm space-y-6"
        >
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-[#059669] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-[#111827]">
              شكراً لك! تم تسجيل طلبك بنجاح
            </h1>
            <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
              سيتصل بك فريق <strong className="text-[#111827]">متجر معصم (MAASSEM STORE)</strong>{' '}
              هاتفياً في أقرب وقت لتأكيد طلبيتك وشحنها إلى ولايتك. يرجى إبقاء هاتفك متاحاً.
            </p>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-200 text-sm font-black text-[#1D4ED8]">
              <span>رقم الطلبية:</span>
              <span dir="ltr" data-testid="landing-order-id">
                {confirmedOrder.orderId}
              </span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8F9FA] border border-[#E5E7EB] space-y-2.5 text-xs sm:text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#6B7280]">الاسم الكامل</span>
              <span className="font-bold text-[#111827]">{confirmedOrder.customer.fullName}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#6B7280]">رقم الهاتف</span>
              <span className="font-bold text-[#111827]" dir="ltr">
                {confirmedOrder.customer.phone}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#6B7280]">الولاية والبلدية</span>
              <span className="font-bold text-[#111827] text-left">
                {confirmedOrder.customer.wilayaCode} - {confirmedOrder.customer.wilayaName} (
                {confirmedOrder.customer.commune})
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#6B7280]">طريقة التوصيل</span>
              <span className="font-bold text-[#111827]">{deliveryLabel}</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#FFFFFF] border border-[#E5E7EB] space-y-2.5 text-xs sm:text-sm">
            {confirmedOrder.items.map((it, idx) => (
              <div key={`${it.id}-${idx}`} className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-bold text-[#111827]">{it.name}</div>
                  <div className="text-[11px] text-[#6B7280]">
                    {[it.color, it.size, `الكمية: ${it.quantity}`].filter(Boolean).join(' • ')}
                  </div>
                </div>
                <span className="font-extrabold text-[#111827] shrink-0">
                  {formatDzd(confirmedOrder.pricing.subtotal)}
                </span>
              </div>
            ))}

            <div className="pt-2.5 border-t border-[#E5E7EB] space-y-1.5">
              <div className="flex justify-between text-[#6B7280]">
                <span>سعر التوصيل</span>
                <span className="font-bold text-[#111827]">
                  {confirmedOrder.pricing.deliveryPrice === 0
                    ? 'مجاني'
                    : formatDzd(confirmedOrder.pricing.deliveryPrice)}
                </span>
              </div>
              <div className="flex justify-between items-baseline text-base font-black pt-1">
                <span className="text-[#111827]">المجموع النهائي عند الاستلام</span>
                <span className="text-[#2563EB]">{formatDzd(confirmedOrder.pricing.total)}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs text-[#6B7280] font-semibold">
            <ShieldCheck className="w-4 h-4 text-[#059669]" />
            <span>الدفع نقداً عند الاستلام بعد معاينة المنتج</span>
          </div>
        </div>
      </div>
    );
  }

  const galleryImages =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : [product.image];
  const videoInfo = getEmbedVideoInfo(product.landingVideoUrl);
  const specList =
    Array.isArray(product.specs) && product.specs.length > 0
      ? product.specs
      : product.features || [];
  const reviews = Array.isArray(product.landingReviews) ? product.landingReviews : [];
  const faqList = Array.isArray(product.landingFaq) ? product.landingFaq : [];
  const showStickyCta = !isFormVisible;
  const cooldownSeconds = Math.ceil(cooldownMs / 1000);
  const cooldownMins = Math.floor(cooldownSeconds / 60);
  const cooldownSecs = cooldownSeconds % 60;

  return (
    <div dir="rtl" className="min-h-screen bg-[#F8F9FA] text-[#111827] pb-28">
      <div className="max-w-lg mx-auto px-3 sm:px-4 pt-3 sm:pt-5 space-y-5">
        {/* (a) High-res Swipeable Product Image Gallery + Optional Video */}
        <section className="space-y-3">
          <div className="relative rounded-3xl bg-[#F3F4F6] border border-[#E5E7EB] overflow-hidden">
            <div
              ref={galleryRef}
              onScroll={handleGalleryScroll}
              className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth"
            >
              {galleryImages.map((imgUrl, idx) => (
                <div
                  key={`${imgUrl}-${idx}`}
                  className="w-full shrink-0 snap-center aspect-square flex items-center justify-center p-5 sm:p-7"
                >
                  <img
                    src={optimizeCloudinaryUrl(imgUrl, 'f_auto,q_auto,w_800')}
                    alt={`${product.name} - ${idx + 1}`}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    decoding={idx === 0 ? 'sync' : 'async'}
                    fetchPriority={idx === 0 ? 'high' : undefined}
                    onError={(e) => handleProductImageError(e, product)}
                    className="w-full h-full object-contain"
                  />
                </div>
              ))}
            </div>

            {product.discountPercent > 0 && (
              <span className="absolute top-3.5 right-3.5 px-3 py-1 rounded-xl bg-[#D97706] text-[#FFFFFF] text-xs font-extrabold shadow-sm">
                تخفيض -{product.discountPercent}%
              </span>
            )}

            {galleryImages.length > 1 && (
              <div className="absolute bottom-3 left-0 right-0 flex items-center justify-center gap-1.5">
                {galleryImages.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => scrollToSlide(idx)}
                    aria-label={`الصورة ${idx + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      activeSlide === idx ? 'w-6 bg-[#2563EB]' : 'w-2 bg-[#111827]/30'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {galleryImages.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={`thumb-${idx}`}
                  type="button"
                  onClick={() => scrollToSlide(idx)}
                  aria-label={`عرض صورة ${idx + 1}`}
                  className={`w-16 h-16 shrink-0 rounded-xl bg-[#F3F4F6] p-1 border-2 transition-all ${
                    activeSlide === idx
                      ? 'border-[#2563EB] ring-2 ring-[#2563EB]/20'
                      : 'border-[#E5E7EB] opacity-80'
                  }`}
                >
                  <img
                    src={optimizeCloudinaryUrl(imgUrl, 'f_auto,q_auto,w_200')}
                    alt={`${product.shortName} ${idx + 1}`}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => handleProductImageError(e, product)}
                    className="w-full h-full object-contain rounded-lg"
                  />
                </button>
              ))}
            </div>
          )}

          {videoInfo && (
            <div className="rounded-2xl overflow-hidden bg-[#111827] border border-[#E5E7EB]">
              {videoInfo.type === 'link' ? (
                <a
                  href={videoInfo.src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[52px] px-4 py-3 flex items-center justify-center gap-2 text-xs sm:text-sm font-extrabold text-[#FFFFFF] hover:bg-white/10 transition-colors"
                >
                  <PlayCircle className="w-5 h-5 text-[#F59E0B]" />
                  <span>شاهد فيديو توضيحي للمنتج</span>
                </a>
              ) : !isVideoPlaying ? (
                <button
                  type="button"
                  onClick={() => setIsVideoPlaying(true)}
                  className="w-full min-h-[56px] px-4 py-3.5 flex items-center justify-center gap-2.5 text-xs sm:text-sm font-extrabold text-[#FFFFFF] hover:bg-white/10 transition-colors"
                >
                  <PlayCircle className="w-6 h-6 text-[#F59E0B] shrink-0" />
                  <span>شاهد فيديو المنتج — اضغط للتشغيل</span>
                </button>
              ) : videoInfo.type === 'video' ? (
                <video
                  src={videoInfo.src}
                  controls
                  autoPlay
                  playsInline
                  preload="none"
                  className="w-full max-h-[380px] object-contain bg-[#111827]"
                />
              ) : (
                <div className="aspect-video w-full">
                  <iframe
                    src={videoInfo.src}
                    title={product.name}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                </div>
              )}
            </div>
          )}
        </section>

        {/* (b) Marketing Title + Price + Strikethrough Old Price + Discount Badge */}
        <section className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-100 text-[#1D4ED8] text-[11px] font-extrabold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>عرض حصري — الدفع عند الاستلام</span>
          </div>

          <h1 className="text-xl sm:text-2xl font-black text-[#111827] leading-snug">
            {product.landingMarketingTitle || product.name}
          </h1>

          <div className="flex flex-wrap items-baseline gap-2.5">
            <span className="text-2xl sm:text-3xl font-black text-[#111827]">
              {formatDzd(subtotal)}
            </span>
            {product.oldPrice > product.price && (!activeBundle || activeBundle.id === 'single') && (
              <span className="text-sm sm:text-base text-[#6B7280] line-through">
                {formatDzd(product.oldPrice)}
              </span>
            )}
            {product.discountPercent > 0 && (
              <span className="px-2.5 py-0.5 rounded-lg bg-[#D97706] text-[#FFFFFF] text-xs font-extrabold">
                وفّر {product.discountPercent}%
              </span>
            )}
          </div>

          {/* (c) Variant Selectors (Color / Size) */}
          {product.variants?.colors?.length > 0 && (
            <div className="pt-2 space-y-2">
              <div className="text-xs font-extrabold text-[#111827]">
                اختر اللون: <span className="text-[#2563EB]">{selectedColor}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.variants.colors.map((color) => {
                  const active = selectedColor === color;
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-bold border transition-colors ${
                        active
                          ? 'bg-[#2563EB] text-[#FFFFFF] border-[#2563EB] shadow-sm'
                          : 'bg-[#F8F9FA] text-[#111827] border-[#E5E7EB] hover:border-[#2563EB]'
                      }`}
                    >
                      {color}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {product.variants?.sizes?.length > 0 && (
            <div className="pt-2 space-y-2">
              <div className="text-xs font-extrabold text-[#111827]">
                اختر المقاس / الإصدار: <span className="text-[#2563EB]">{selectedSize}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.variants.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-bold border transition-colors ${
                        active
                          ? 'bg-[#2563EB] text-[#FFFFFF] border-[#2563EB] shadow-sm'
                          : 'bg-[#F8F9FA] text-[#111827] border-[#E5E7EB] hover:border-[#2563EB]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* (d) Quantity Bundles Selector (landingBundles) */}
        {bundleOptions.length > 0 && (
          <section className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-4 sm:p-5 space-y-3">
            <h2 className="text-sm sm:text-base font-black text-[#111827]">
              اختر العرض المناسب لك (وفّر أكثر)
            </h2>
            <div className="space-y-2.5">
              {bundleOptions.map((bundle) => {
                const selected = activeBundle?.id === bundle.id;
                return (
                  <button
                    key={bundle.id}
                    type="button"
                    onClick={() => setSelectedBundleId(bundle.id)}
                    className={`w-full min-h-[60px] p-3.5 rounded-2xl border-2 text-right transition-all flex items-center justify-between gap-3 ${
                      selected
                        ? 'border-[#2563EB] bg-blue-50/60 shadow-sm'
                        : 'border-[#E5E7EB] bg-[#F8F9FA] hover:border-[#2563EB]/50'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          selected ? 'border-[#2563EB] bg-[#2563EB]' : 'border-[#9CA3AF] bg-white'
                        }`}
                      >
                        {selected && <Check className="w-3 h-3 text-white" />}
                      </span>
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs sm:text-sm font-extrabold text-[#111827]">
                            {bundle.label}
                          </span>
                          {bundle.badge && (
                            <span className="px-2 py-0.5 rounded-md bg-[#D97706] text-[#FFFFFF] text-[10px] font-extrabold">
                              {bundle.badge}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#6B7280]">
                          <span>الكمية: {bundle.quantity}</span>
                          {bundle.freeShipping && (
                            <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700">
                              توصيل مجاني
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-sm sm:text-base font-black text-[#111827] shrink-0">
                      {formatDzd(bundle.price)}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* (e) Embedded Cash-on-Delivery (COD) Quick Order Form */}
        <section
          ref={orderFormRef}
          id="landing-order-form"
          className="bg-[#FFFFFF] border-2 border-[#2563EB]/25 rounded-3xl p-4 sm:p-5 shadow-sm space-y-4 scroll-mt-4"
        >
          <div className="text-center space-y-1 pb-3 border-b border-[#E5E7EB]">
            <h2 className="text-base sm:text-lg font-black text-[#111827]">
              اطلب الآن — الدفع عند الاستلام
            </h2>
            <p className="text-xs text-[#6B7280]">
              املأ معلوماتك في أقل من 30 ثانية وسنتصل بك لتأكيد الطلب
            </p>
          </div>

          {cooldownMs > 0 && (
            <div
              role="status"
              className="p-3 rounded-xl bg-[#FFFBEB] border border-[#D97706]/40 flex items-start gap-2 text-xs text-[#92400E]"
            >
              <Clock className="w-4 h-4 shrink-0 mt-0.5 text-[#D97706]" />
              <div>
                حماية ضد تكرار الطلب: يمكنك إرسال طلب جديد بعد{' '}
                <strong dir="ltr">
                  {cooldownMins}:{String(cooldownSecs).padStart(2, '0')}
                </strong>
                .
              </div>
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2 text-xs font-bold text-red-700"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {wilayasStatus === 'loading' ? (
            <div className="py-8 flex items-center justify-center gap-2 text-xs sm:text-sm text-[#6B7280]">
              <Loader2 className="w-5 h-5 animate-spin text-[#2563EB]" />
              <span>جاري تحميل قائمة الـ 69 ولاية...</span>
            </div>
          ) : wilayasStatus === 'error' ? (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-center space-y-2.5">
              <p className="text-xs font-bold text-red-700">تعذر تحميل أسعار التوصيل.</p>
              <button
                type="button"
                onClick={loadWilayas}
                className="min-h-[44px] px-4 rounded-xl bg-[#2563EB] text-white text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-4 h-4" />
                <span>إعادة المحاولة</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmitOrder} noValidate className="space-y-3.5">
              {/* Full Name */}
              <div>
                <label
                  htmlFor="lp-fullname"
                  className="block text-xs font-extrabold text-[#111827] mb-1"
                >
                  الاسم الكامل <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#6B7280] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="lp-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val.trim().length > 0) {
                        fireInitiateCheckoutOnce();
                      }
                      setFullName(val);
                      if (fieldErrors.fullName) {
                        setFieldErrors((prev) => ({ ...prev, fullName: '' }));
                      }
                    }}
                    placeholder="اكتب اسمك ولقبك"
                    className={`w-full min-h-[46px] pr-10 pl-3 rounded-xl border text-sm bg-[#F8F9FA] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 ${
                      fieldErrors.fullName
                        ? 'border-red-500'
                        : 'border-[#E5E7EB] focus:border-[#2563EB]'
                    }`}
                  />
                </div>
                {fieldErrors.fullName && (
                  <p className="mt-1 text-xs font-bold text-red-600">{fieldErrors.fullName}</p>
                )}
              </div>

              {/* Phone Number */}
              <div>
                <label
                  htmlFor="lp-phone"
                  className="block text-xs font-extrabold text-[#111827] mb-1"
                >
                  رقم الهاتف <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#6B7280] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="lp-phone"
                    type="tel"
                    inputMode="numeric"
                    dir="ltr"
                    required
                    value={phone}
                    onChange={handlePhoneChange}
                    placeholder="05 / 06 / 07 XX XX XX XX"
                    className={`w-full min-h-[46px] pr-10 pl-3 rounded-xl border text-sm text-right bg-[#F8F9FA] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 ${
                      fieldErrors.phone
                        ? 'border-red-500'
                        : 'border-[#E5E7EB] focus:border-[#2563EB]'
                    }`}
                  />
                </div>
                {fieldErrors.phone && (
                  <p className="mt-1 text-xs font-bold text-red-600">{fieldErrors.phone}</p>
                )}
              </div>

              {/* Wilaya & Commune */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="lp-wilaya"
                    className="block text-xs font-extrabold text-[#111827] mb-1"
                  >
                    الولاية (69 ولاية) <span className="text-red-600">*</span>
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-[#6B7280] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      id="lp-wilaya"
                      value={wilayaCode}
                      onChange={(e) => setWilayaCode(e.target.value)}
                      className="w-full min-h-[46px] pr-10 pl-3 rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] focus:bg-[#FFFFFF] text-sm font-bold text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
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
                  <label
                    htmlFor="lp-commune"
                    className="block text-xs font-extrabold text-[#111827] mb-1"
                  >
                    البلدية <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="lp-commune"
                    type="text"
                    required
                    value={commune}
                    onChange={(e) => {
                      setCommune(e.target.value);
                      if (fieldErrors.commune) {
                        setFieldErrors((prev) => ({ ...prev, commune: '' }));
                      }
                    }}
                    placeholder="اكتب اسم البلدية"
                    className={`w-full min-h-[46px] px-3 rounded-xl border text-sm bg-[#F8F9FA] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 ${
                      fieldErrors.commune
                        ? 'border-red-500'
                        : 'border-[#E5E7EB] focus:border-[#2563EB]'
                    }`}
                  />
                  {fieldErrors.commune && (
                    <p className="mt-1 text-xs font-bold text-red-600">{fieldErrors.commune}</p>
                  )}
                </div>
              </div>

              {/* Delivery Type Toggle */}
              <div>
                <span className="block text-xs font-extrabold text-[#111827] mb-1.5">
                  طريقة التوصيل
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setDeliveryType('home')}
                    className={`min-h-[58px] p-3 rounded-xl border-2 text-right transition-all flex flex-col justify-between ${
                      deliveryType === 'home'
                        ? 'border-[#2563EB] bg-blue-50/70'
                        : 'border-[#E5E7EB] bg-[#FFFFFF]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-extrabold text-[#111827]">للمنزل</span>
                      <Home
                        className={`w-4 h-4 ${
                          deliveryType === 'home' ? 'text-[#2563EB]' : 'text-[#6B7280]'
                        }`}
                      />
                    </div>
                    <span className="text-xs font-black text-[#2563EB] mt-1">
                      {isFreeShipping
                        ? 'مجاني'
                        : selectedWilaya
                          ? formatDzd(selectedWilaya.home_price)
                          : '—'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliveryType('desk')}
                    className={`min-h-[58px] p-3 rounded-xl border-2 text-right transition-all flex flex-col justify-between ${
                      deliveryType === 'desk'
                        ? 'border-[#2563EB] bg-blue-50/70'
                        : 'border-[#E5E7EB] bg-[#FFFFFF]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-extrabold text-[#111827]">Stop Desk</span>
                      <Building2
                        className={`w-4 h-4 ${
                          deliveryType === 'desk' ? 'text-[#2563EB]' : 'text-[#6B7280]'
                        }`}
                      />
                    </div>
                    <span className="text-xs font-black text-[#2563EB] mt-1">
                      {isFreeShipping
                        ? 'مجاني'
                        : selectedWilaya
                          ? formatDzd(selectedWilaya.desk_price)
                          : '—'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Live Order Summary */}
              <div className="p-3.5 rounded-2xl bg-[#F8F9FA] border border-[#E5E7EB] space-y-2 text-xs sm:text-sm">
                <div className="flex items-center justify-between text-[#4B5563]">
                  <span>
                    {activeBundle && activeBundle.id !== 'single'
                      ? `سعر العرض (${activeBundle.quantity} قطع)`
                      : 'سعر المنتج'}
                  </span>
                  <span className="font-extrabold text-[#111827]">{formatDzd(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-[#4B5563]">
                  <span>سعر التوصيل</span>
                  <span
                    className={`font-extrabold ${
                      isFreeShipping ? 'text-[#059669]' : 'text-[#111827]'
                    }`}
                  >
                    {isFreeShipping ? 'مجاني' : formatDzd(deliveryPrice)}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#E5E7EB] flex items-center justify-between text-base font-black">
                  <span className="text-[#111827]">المجموع النهائي</span>
                  <span className="text-[#2563EB]" data-testid="landing-live-total">
                    {formatDzd(total)}
                  </span>
                </div>
              </div>

              {/* Prominent Blue CTA Button with Double-Submit Protection */}
              <button
                type="submit"
                disabled={isSubmitting || cooldownMs > 0}
                data-testid="landing-submit-btn"
                className="w-full min-h-[54px] px-5 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#1E40AF] disabled:opacity-60 text-[#FFFFFF] text-base font-black inline-flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25 transition-colors"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>جاري تأكيد طلبك...</span>
                  </>
                ) : (
                  <span>تأكيد الطلب الآن</span>
                )}
              </button>
            </form>
          )}
        </section>

        {/* (f) Trust Bar directly below the form */}
        <section
          aria-label="ضمانات متجر معصم"
          className="px-4 py-3 rounded-2xl bg-[#111827] text-[#FFFFFF] text-center text-xs font-extrabold flex items-center justify-center gap-2 leading-relaxed"
        >
          <Truck className="w-4 h-4 text-[#F59E0B] shrink-0 hidden sm:block" />
          <span>الدفع عند الاستلام • توصيل سريع لـ 69 ولاية • إمكانية المعاينة قبل الدفع</span>
        </section>

        {/* (g) Product Description & Key Bullet Features */}
        {(product.description || specList.length > 0) && (
          <section className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-4 sm:p-5 space-y-3.5">
            <h2 className="text-sm sm:text-base font-black text-[#111827]">
              تفاصيل ومميزات المنتج
            </h2>
            {product.description && (
              <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            )}
            {specList.length > 0 && (
              <ul className="space-y-2 pt-1">
                {specList.map((feat, idx) => (
                  <li
                    key={`${feat}-${idx}`}
                    className="flex items-start gap-2 text-xs sm:text-sm text-[#111827] font-semibold"
                  >
                    <Check className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* (g.2) Customer Reviews Section (آراء الزبائن) */}
        {reviews.length > 0 && (
          <section className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-4 sm:p-5 space-y-3">
            <h2 className="text-sm sm:text-base font-black text-[#111827]">آراء الزبائن</h2>
            <div className="space-y-2.5">
              {reviews.map((rev, idx) => (
                <div
                  key={rev.id || idx}
                  className="p-3.5 rounded-xl bg-[#F8F9FA] border border-[#E5E7EB] space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-extrabold text-[#111827]">
                      {rev.name || 'زبون متجر معصم'}
                    </span>
                    <div className="flex items-center gap-0.5" aria-label={`تقييم ${rev.rating} من 5`}>
                      {Array.from({ length: Math.min(5, Math.max(1, Number(rev.rating) || 5)) }).map(
                        (_, sIdx) => (
                          <Star
                            key={sIdx}
                            className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]"
                          />
                        )
                      )}
                    </div>
                  </div>
                  {rev.comment && (
                    <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                      {rev.comment}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* (g.3) Compact FAQ Accordion (أسئلة شائعة) */}
        {faqList.length > 0 && (
          <section className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-4 sm:p-5 space-y-2.5">
            <h2 className="text-sm sm:text-base font-black text-[#111827]">أسئلة شائعة</h2>
            <div className="divide-y divide-[#E5E7EB] border border-[#E5E7EB] rounded-xl overflow-hidden">
              {faqList.map((faq, idx) => {
                const faqKey = faq.id || `faq-${idx}`;
                const isOpen = openFaqId === faqKey;
                return (
                  <div key={faqKey} className="bg-[#FFFFFF]">
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : faqKey)}
                      className="w-full min-h-[46px] px-3.5 py-3 flex items-center justify-between gap-2 text-right text-xs sm:text-sm font-extrabold text-[#111827] hover:bg-[#F8F9FA]"
                    >
                      <span>{faq.question}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#2563EB] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#6B7280] shrink-0" />
                      )}
                    </button>
                    {isOpen && faq.answer && (
                      <div className="px-3.5 pb-3.5 text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Conditional Floating WhatsApp Button (ONLY if landingShowWhatsapp === true) */}
      {product.landingShowWhatsapp === true && (
        <a
          href={buildGeneralWhatsAppUrl(storeSettings?.whatsappNumber)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="تواصل معنا عبر واتساب"
          data-testid="landing-floating-whatsapp"
          className={`fixed left-4 z-40 w-13 h-13 min-w-[52px] min-h-[52px] rounded-full bg-[#059669] hover:bg-[#047857] text-[#FFFFFF] shadow-lg flex items-center justify-center transition-all ${
            showStickyCta ? 'bottom-24' : 'bottom-5'
          }`}
        >
          <MessageCircle className="w-6 h-6" />
        </a>
      )}

      {/* (h) Sticky Bottom CTA Bar (auto-hides via IntersectionObserver when order form is visible) */}
      {showStickyCta && (
        <div
          data-testid="landing-sticky-cta"
          className="fixed bottom-0 inset-x-0 z-30 bg-[#FFFFFF]/95 backdrop-blur-md border-t border-[#E5E7EB] shadow-[0_-6px_20px_rgba(0,0,0,0.06)] safe-bottom"
        >
          <div className="max-w-lg mx-auto px-3.5 py-2.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-[#6B7280]">المجموع التقريبي</div>
              <div className="text-base sm:text-lg font-black text-[#111827] truncate">
                {formatDzd(total)}
              </div>
            </div>

            <button
              type="button"
              onClick={scrollToOrderForm}
              className="min-h-[48px] px-7 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFFFF] text-sm sm:text-base font-black shadow-md shadow-blue-600/25 transition-colors shrink-0"
            >
              اطلب الآن
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

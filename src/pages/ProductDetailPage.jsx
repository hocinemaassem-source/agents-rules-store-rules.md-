import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Bell,
  Check,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck
} from 'lucide-react';
import {
  buildNotifyMeWhatsAppUrl,
  formatDzd,
  getProductById
} from '../services/storeService';
import { trackViewContent } from '../lib/pixels';
import CodOrderForm from '../components/CodOrderForm';
import OrderConfirmation from '../components/OrderConfirmation';
import { useStore } from '../context/StoreContext';
import { handleProductImageError } from '../utils/fallbackImage';

export default function ProductDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const homePath = location.pathname.startsWith('/preview') ? '/preview' : '/';
  const { addToCart, storeSettings } = useStore();

  const [product, setProduct] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | not_found | error
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const loadProduct = async () => {
    setStatus('loading');
    try {
      const found = await getProductById(id);
      if (!found) {
        setStatus('not_found');
        return;
      }
      setProduct(found);
      setSelectedColor(found.variants?.colors?.[0] || '');
      setSelectedSize(found.variants?.sizes?.[0] || '');
      setActiveImageIndex(0);
      setQuantity(1);
      setConfirmedOrder(null);
      setStatus('ready');
      trackViewContent(found);
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    loadProduct();
  }, [id]);

  if (status === 'loading') {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 flex items-center justify-center gap-3 text-sm text-[#57534E]">
        <Loader2 className="w-6 h-6 animate-spin text-[#B45309]" />
        <span>جاري تحميل تفاصيل المنتج...</span>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-red-600 mx-auto" />
        <h1 className="text-lg font-black text-[#1C1917]">تعذر تحميل المنتج</h1>
        <button
          type="button"
          onClick={loadProduct}
          className="min-h-[44px] px-5 rounded-xl bg-[#B45309] text-white text-sm font-bold inline-flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          <span>إعادة المحاولة</span>
        </button>
      </div>
    );
  }

  if (status === 'not_found' || !product) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-xl font-black text-[#1C1917]">المنتج غير موجود</h1>
        <p className="text-sm text-[#57534E]">
          ربما تم نقل المنتج أو تعديل رابطه. يمكنك العودة إلى الرئيسية لتصفح كل العروض.
        </p>
        <Link
          to={homePath}
          className="min-h-[44px] px-5 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white text-sm font-bold inline-flex items-center gap-2"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة إلى المتجر</span>
        </Link>
      </div>
    );
  }

  const isInStock = product.inStock !== false;
  const outOfStockLabel = product.availabilityLabel || 'نفدت الدفعة — قريباً';
  const notifyUrl = buildNotifyMeWhatsAppUrl(product, storeSettings?.whatsappNumber);
  const specList =
    Array.isArray(product.specs) && product.specs.length > 0
      ? product.specs
      : product.features || [];

  const orderItems = [
    {
      id: product.id,
      name: product.name,
      shortName: product.shortName,
      price: product.price,
      image: product.image,
      color: selectedColor,
      size: selectedSize,
      quantity
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-8 space-y-6">
      <nav aria-label="مسار التنقل" className="flex items-center gap-2 text-xs sm:text-sm text-[#57534E]">
        <Link to={homePath} className="hover:text-[#B45309] font-bold inline-flex items-center gap-1">
          <ArrowRight className="w-4 h-4" />
          <span>الرئيسية</span>
        </Link>
        <span>/</span>
        <span className="truncate font-semibold text-[#1C1917]">{product.shortName}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Product Image & Details */}
        <div className="lg:col-span-6 space-y-5">
          <div className="space-y-3">
            <div className="relative rounded-3xl bg-[#F3F4F6] border border-[#E5E7EB] aspect-square overflow-hidden flex items-center justify-center p-6 sm:p-10">
              <img
                src={(product.images && product.images[activeImageIndex]) || product.image}
                alt={product.name}
                onError={(e) => handleProductImageError(e, product)}
                className="w-full h-full object-contain"
              />
              {product.discountPercent > 0 && (
                <span
                  style={{
                    backgroundColor: 'var(--ms-primary, #D97706)',
                    color: 'var(--ms-primary-text, #FFFFFF)'
                  }}
                  className="absolute top-4 right-4 px-3 py-1.5 rounded-xl text-xs font-extrabold shadow-sm"
                >
                  تخفيض -{product.discountPercent}%
                </span>
              )}
              {!isInStock ? (
                <span className="absolute bottom-4 right-4 left-4 text-center px-3 py-2 rounded-xl bg-[#475569] text-[#FFFFFF] text-xs sm:text-sm font-extrabold shadow-sm">
                  {outOfStockLabel}
                </span>
              ) : (
                product.badge && (
                  <span className="absolute top-4 left-4 px-3 py-1.5 rounded-xl bg-[#111827] text-[#FDE68A] text-xs font-bold">
                    {product.badge}
                  </span>
                )
              )}
            </div>

            {product.images && product.images.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {product.images.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    aria-label={`عرض صورة ${idx + 1}`}
                    className={`w-16 h-16 shrink-0 rounded-xl bg-[#F3F4F6] p-1 border-2 transition-all ${
                      activeImageIndex === idx
                        ? 'border-[#D97706] ring-2 ring-[#D97706]/25'
                        : 'border-[#E5E7EB] opacity-80 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.shortName} ${idx + 1}`}
                      onError={(e) => handleProductImageError(e, product)}
                      className="w-full h-full object-contain rounded-lg"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-lg bg-[#F8F9FA] border border-[#E5E7EB] font-bold text-[#6B7280]">
                {product.category}
              </span>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 font-extrabold text-[#111827]">
                  <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
                  {product.rating} ({product.reviewsCount} تقييم)
                </span>
                {isInStock ? (
                  <span className="text-[#059669] font-bold">متوفر ({product.stock} قطعة)</span>
                ) : (
                  <span className="px-2 py-0.5 rounded-md bg-[#475569] text-[#FFFFFF] text-[11px] font-bold">
                    {outOfStockLabel}
                  </span>
                )}
              </div>
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-[#111827] leading-snug">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3">
              <span className="text-2xl sm:text-3xl font-black text-[#111827]">
                {formatDzd(product.price)}
              </span>
              {product.oldPrice > product.price && (
                <span className="text-sm sm:text-base text-[#6B7280] line-through">
                  {formatDzd(product.oldPrice)}
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
              {product.description}
            </p>

            {/* Variants (only when inStock) */}
            {isInStock && product.variants?.colors?.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-extrabold text-[#111827]">
                  اللون المختار: <span className="text-[#D97706]">{selectedColor}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.variants.colors.map((color) => {
                    const active = selectedColor === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold border transition-colors ${
                          active
                            ? 'bg-[#111827] text-[#FFFFFF] border-[#111827]'
                            : 'bg-[#F8F9FA] text-[#111827] border-[#E5E7EB] hover:border-[#D97706]'
                        }`}
                      >
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {isInStock && product.variants?.sizes?.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-extrabold text-[#111827]">
                  المقاس / الإصدار: <span className="text-[#D97706]">{selectedSize}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.variants.sizes.map((size) => {
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold border transition-colors ${
                          active
                            ? 'bg-[#111827] text-[#FFFFFF] border-[#111827]'
                            : 'bg-[#F8F9FA] text-[#111827] border-[#E5E7EB] hover:border-[#D97706]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity & Add to Cart (only when inStock) */}
            {isInStock && (
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="إنقاص الكمية"
                    className="w-10 h-10 rounded-lg hover:bg-[#F3F4F6] inline-flex items-center justify-center text-[#111827]"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-black text-[#111827]" data-testid="product-qty">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock || 10, q + 1))}
                    aria-label="زيادة الكمية"
                    className="w-10 h-10 rounded-lg hover:bg-[#F3F4F6] inline-flex items-center justify-center text-[#111827]"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    addToCart(product, {
                      color: selectedColor,
                      size: selectedSize,
                      quantity
                    })
                  }
                  className="flex-1 min-h-[48px] px-4 rounded-xl border border-[#111827] bg-[#FFFFFF] hover:bg-[#F8F9FA] text-[#111827] text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <ShoppingBag className="w-4 h-4 text-[#D97706]" />
                  <span>أضف إلى السلة</span>
                </button>
              </div>
            )}

            {specList.length > 0 && (
              <div className="pt-4 border-t border-[#E5E7EB] space-y-2">
                <h2 className="text-xs font-extrabold text-[#111827]">أبرز المواصفات والمميزات</h2>
                <ul className="space-y-1.5">
                  {specList.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-xs sm:text-sm text-[#6B7280]">
                      <Check className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Direct COD Checkout Panel OR Out-of-Stock Notify Panel */}
        <div className="lg:col-span-6 lg:sticky lg:top-20">
          {!isInStock ? (
            <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#475569] text-[#FFFFFF] text-xs font-extrabold">
                <Bell className="w-4 h-4" />
                <span>{outOfStockLabel}</span>
              </div>

              <div className="space-y-1.5">
                <h2 className="text-base sm:text-lg font-black text-[#111827]">
                  نفدت الدفعة الحالية — احجز أولويتك في الدفعة القادمة
                </h2>
                <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
                  بسبب الإقبال الكبير على <strong>{product.name}</strong>، نفدت الكمية مؤقتاً. اضغط
                  على الزر أدناه لإرسال رسالة واتساب جاهزة وسنُعلمك فور وصول الدفعة الجديدة بالسعر
                  نفسه ({formatDzd(product.price)}).
                </p>
              </div>

              <a
                href={notifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="detail-notify-me-btn"
                className="w-full min-h-[48px] px-5 rounded-xl bg-[#FFFBEB] hover:bg-[#FEF3C7] active:bg-[#FEF3C7] border border-[#D97706] text-[#B45309] text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Bell className="w-4 h-4 text-[#B45309]" />
                <span>أخبرني عند التوفر عبر واتساب</span>
              </a>

              <div className="pt-2 grid grid-cols-2 gap-2 text-[11px] text-[#6B7280]">
                <div className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                  <span>توصيل إلى 69 ولاية</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                  <span>دفع عند الاستلام ومعاينة</span>
                </div>
              </div>
            </div>
          ) : confirmedOrder ? (
            <OrderConfirmation
              order={confirmedOrder}
              onReset={() => setConfirmedOrder(null)}
            />
          ) : (
            <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-4 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB]">
                <div>
                  <h2 className="text-base sm:text-lg font-black text-[#111827]">
                    استمارة الطلب السريع (الدفع عند الاستلام)
                  </h2>
                  <p className="text-xs text-[#6B7280] mt-0.5">
                    املأ معلوماتك أدناه وسنتصل بك لتأكيد الشحن إلى ولايتك.
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-[#FFFBEB] border border-[#D97706]/40 text-[11px] font-extrabold text-[#B45309] shrink-0">
                  69 ولاية
                </span>
              </div>

              <CodOrderForm
                items={orderItems}
                onOrderCreated={(order) => setConfirmedOrder(order)}
                submitLabel="تأكيد الطلب الآن — الدفع عند الاستلام"
              />

              <div className="pt-2 grid grid-cols-2 gap-2 text-[11px] text-[#6B7280]">
                <div className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                  <span>توصيل خلال 24–72 ساعة</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                  <span>معاينة المنتج قبل الدفع</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

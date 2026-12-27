import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  Banknote,
  CheckCircle2,
  Copy,
  PackageCheck,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck
} from 'lucide-react';
import { getProducts } from '../services/storeService';
import { TRENDING_CATEGORIES } from '../data/trendingElectronics75';
import ProductCard from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

const TRUST_PILL_ICONS = [Truck, Banknote, RotateCcw];
const FEATURE_CARD_ICONS = [Truck, ShieldCheck];

export default function HomePage() {
  const { searchQuery, setSearchQuery, showToast, storeSettings } = useStore();
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [selectedCategory, setSelectedCategory] = useState('الكل');

  const fetchProducts = async () => {
    setStatus('loading');
    try {
      const data = await getProducts();
      setProducts(data);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const categoryPills = useMemo(() => {
    const dynamicCats = [];
    products.forEach((p) => {
      if (p.category && !TRENDING_CATEGORIES.includes(p.category) && !dynamicCats.includes(p.category)) {
        dynamicCats.push(p.category);
      }
    });
    return ['الكل', 'المتوفر الآن', ...TRENDING_CATEGORIES, ...dynamicCats];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matched = products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'الكل'
          ? true
          : selectedCategory === 'المتوفر الآن'
            ? product.inStock !== false
            : product.category === selectedCategory;
      const matchesQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });

    // Always display inStock: true products FIRST, followed by out-of-stock showcase items
    return [...matched].sort((a, b) => {
      const aIn = a.inStock !== false ? 1 : 0;
      const bIn = b.inStock !== false ? 1 : 0;
      return bIn - aIn;
    });
  }, [products, selectedCategory, searchQuery]);

  const promoCode = String(storeSettings?.promoCode || '').trim().toUpperCase();
  const promoDiscount = Number(storeSettings?.promoDiscountPercent || 0);
  const isPromoActive = Boolean(storeSettings?.promoEnabled && promoCode.length > 0);
  const promoButtonLabel = storeSettings?.promoButtonLabel || 'نسخ الكود';

  const handleCopyPromo = async () => {
    if (!isPromoActive) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(promoCode);
      }
      showToast(`تم نسخ كود الخصم ${promoCode} — استخدمه عند إتمام الطلب!`, 'success');
    } catch {
      showToast(`كود الخصم: ${promoCode}`, 'info');
    }
  };

  const activeTrustPills = (storeSettings?.heroTrustPills || [])
    .map((pill, idx) => ({ ...pill, icon: TRUST_PILL_ICONS[idx] || Truck, idx }))
    .filter((pill) => pill.enabled !== false && pill.text?.trim());

  const customFeatureCards = (storeSettings?.featureCards || [])
    .map((card, idx) => ({ ...card, icon: FEATURE_CARD_ICONS[idx] || Truck, idx }))
    .filter((card) => card.enabled !== false);

  const staticFeatureCards = [
    {
      icon: PackageCheck,
      title: 'تغليف آمن ومحكم',
      desc: 'فحص شامل لكل منتج قبل الشحن'
    },
    {
      icon: CheckCircle2,
      title: 'تأكيد سريع بالهاتف',
      desc: 'خدمة زبائن متوفرة طيلة أيام الأسبوع'
    }
  ];

  const allFeatureCards = [...customFeatureCards, ...staticFeatureCards];

  return (
    <div className="space-y-8 sm:space-y-12 pb-6">
      {/* CUSTOMIZABLE HERO BANNER */}
      <section
        data-testid="store-hero"
        style={{
          backgroundImage:
            'linear-gradient(135deg, var(--ms-hero-start, #272017) 0%, var(--ms-hero-end, #12100E) 100%)',
          color: 'var(--ms-hero-text, #FFFFFF)'
        }}
        className="relative overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#F59E0B]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full opacity-20 blur-3xl"
          style={{ backgroundColor: 'var(--ms-primary, #B45309)' }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
          <div className="max-w-3xl space-y-5">
            {storeSettings?.heroBadgeEnabled !== false && (
              <div
                data-testid="hero-badge"
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-[#F59E0B]/40 text-[#FDE68A] text-xs sm:text-sm font-bold"
              >
                <Sparkles className="w-4 h-4 text-[#F59E0B] shrink-0" />
                <span>
                  {storeSettings?.heroBadgeText || 'MAASSEM STORE • متجر معصم الرسمي في الجزائر'}
                </span>
              </div>
            )}

            <h1
              data-testid="hero-title"
              className="text-2xl sm:text-4xl lg:text-5xl font-black leading-tight tracking-tight"
            >
              {storeSettings?.heroTitle || 'أناقة وجودة مختارة بعناية، وتوصيل سريع إلى 69 ولاية'}
            </h1>

            <p
              data-testid="hero-subtitle"
              className="text-sm sm:text-base opacity-85 leading-relaxed max-w-2xl"
            >
              {storeSettings?.heroSubtitle ||
                'اطلب بثقة تامة من متجر معصم بدون بطاقة بنكية — عاين منتجك قبل الدفع.'}
            </p>

            {(storeSettings?.heroCtaEnabled !== false || isPromoActive) && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {storeSettings?.heroCtaEnabled !== false && (
                  <a
                    href="#catalog"
                    data-testid="hero-cta-btn"
                    style={{
                      backgroundColor: 'var(--ms-primary, #B45309)',
                      color: 'var(--ms-primary-text, #FFFFFF)'
                    }}
                    className="min-h-[48px] px-6 rounded-xl hover:opacity-95 text-sm sm:text-base font-extrabold inline-flex items-center gap-2 shadow-lg shadow-black/25 transition-opacity"
                  >
                    <span>{storeSettings?.heroCtaLabel || 'تصفح العروض الآن'}</span>
                    <ArrowDown className="w-4 h-4" />
                  </a>
                )}

                {isPromoActive && (
                  <button
                    type="button"
                    data-testid="hero-promo-btn"
                    onClick={handleCopyPromo}
                    className="min-h-[48px] px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-[#FDE68A] text-xs sm:text-sm font-bold inline-flex items-center gap-2 backdrop-blur-md transition-colors"
                  >
                    <Tag className="w-4 h-4 text-[#F59E0B]" />
                    <span>
                      {promoButtonLabel} {promoCode}
                    </span>
                  </button>
                )}
              </div>
            )}

            {activeTrustPills.length > 0 && (
              <div
                data-testid="hero-trust-pills"
                className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-3"
              >
                {activeTrustPills.map(({ icon: Icon, text, idx }) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/[0.06] border border-white/10 backdrop-blur-md"
                  >
                    <Icon className="w-4 h-4 text-[#F59E0B] shrink-0" />
                    <span className="text-xs sm:text-sm font-bold">{text}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* TRUST / FEATURES STRIP */}
      {allFeatureCards.length > 0 && (
        <section className="max-w-7xl mx-auto px-3 sm:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {allFeatureCards.map(({ icon: Icon, title, desc }, idx) => (
              <div
                key={`${title}-${idx}`}
                className="p-3.5 sm:p-4 rounded-2xl bg-[#FFFFFF] border border-[#E8E5DF] flex items-start gap-3"
              >
                <div
                  style={{ color: 'var(--ms-primary, #B45309)' }}
                  className="w-10 h-10 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] flex items-center justify-center shrink-0"
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-xs sm:text-sm font-extrabold text-[#1C1917] leading-snug">
                    {title}
                  </h2>
                  <p className="text-[11px] sm:text-xs text-[#57534E] mt-0.5 leading-relaxed">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CATALOG SECTION */}
      <section id="catalog" className="max-w-7xl mx-auto px-3 sm:px-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#1C1917]">منتجات متجر معصم المختارة</h2>
            <p className="text-xs sm:text-sm text-[#57534E] mt-1">
              اضغط على «طلب سريع» لتأكيد طلبك مباشرة خلال 30 ثانية بدون تسجيل حساب.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#57534E] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث في المنتجات..."
              className="w-full min-h-[44px] pr-10 pl-3 rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] text-sm text-[#1C1917] placeholder:text-[#57534E] focus:outline-none focus:ring-2 focus:ring-[#B45309]/25 focus:border-[#B45309]"
            />
          </div>
        </div>

        {/* Scrollable Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {categoryPills.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-bold shrink-0 transition-colors border ${
                  active
                    ? 'bg-[#1C1917] text-[#FFFFFF] border-[#1C1917]'
                    : 'bg-[#FFFFFF] text-[#57534E] border-[#E8E5DF] hover:border-[#B45309]/50 hover:text-[#1C1917]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* 5 UI States: Loading, Error with retry, Empty, Populated (+ Toast feedback) */}
        {status === 'loading' && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-[#FFFFFF] border border-[#E8E5DF] rounded-2xl overflow-hidden animate-pulse"
              >
                <div className="aspect-square bg-[#EAE6DF]" />
                <div className="p-3 sm:p-4 space-y-2.5">
                  <div className="h-3 bg-[#EAE6DF] rounded w-1/3" />
                  <div className="h-4 bg-[#EAE6DF] rounded w-5/6" />
                  <div className="h-4 bg-[#EAE6DF] rounded w-1/2" />
                  <div className="h-10 bg-[#EAE6DF] rounded-xl w-full" />
                </div>
              </div>
            ))}
          </div>
        )}

        {status === 'error' && (
          <div className="p-8 rounded-2xl bg-[#FFFFFF] border border-red-200 text-center space-y-3">
            <AlertCircle className="w-9 h-9 text-red-600 mx-auto" />
            <h3 className="text-base font-extrabold text-[#1C1917]">تعذر تحميل المنتجات حالياً</h3>
            <p className="text-xs sm:text-sm text-[#57534E]">
              يرجى التحقق من الاتصال والمحاولة مجدداً.
            </p>
            <button
              type="button"
              onClick={fetchProducts}
              style={{
                backgroundColor: 'var(--ms-primary, #B45309)',
                color: 'var(--ms-primary-text, #FFFFFF)'
              }}
              className="min-h-[44px] px-5 rounded-xl text-sm font-bold inline-flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>إعادة المحاولة</span>
            </button>
          </div>
        )}

        {status === 'ready' && filteredProducts.length === 0 && (
          <div className="p-8 rounded-2xl bg-[#FFFFFF] border border-[#E8E5DF] text-center space-y-3">
            <Search className="w-9 h-9 text-[#57534E] mx-auto opacity-60" />
            <h3 className="text-base font-extrabold text-[#1C1917]">لا توجد منتجات مطابقة لبحثك</h3>
            <p className="text-xs sm:text-sm text-[#57534E]">
              جرب كلمة بحث أخرى أو تصفح جميع الفئات المتاحة.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('الكل');
                setSearchQuery('');
              }}
              className="min-h-[44px] px-5 rounded-xl bg-[#1C1917] hover:bg-[#272017] text-[#FFFFFF] text-xs sm:text-sm font-bold"
            >
              عرض كل المنتجات
            </button>
          </div>
        )}

        {status === 'ready' && filteredProducts.length > 0 && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* HOW TO ORDER IN 3 STEPS */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="bg-[#FFFFFF] border border-[#E8E5DF] rounded-3xl p-5 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg sm:text-2xl font-black text-[#1C1917]">
                كيف تطلب من متجر معصم في 3 خطوات؟
              </h2>
              <p className="text-xs sm:text-sm text-[#57534E] mt-1">
                تجربة شراء جزائرية بسيطة، سريعة ومضمونة 100%.
              </p>
            </div>

            {isPromoActive && (
              <button
                type="button"
                onClick={handleCopyPromo}
                className="p-3.5 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] hover:border-[#B45309] transition-colors flex items-center justify-between sm:justify-start gap-3 text-right"
              >
                <div>
                  <div className="text-[11px] font-bold text-[#92400E]">
                    كود خصم {promoDiscount > 0 ? `${promoDiscount}%` : 'خاص'}
                  </div>
                  <div
                    style={{ color: 'var(--ms-primary, #B45309)' }}
                    className="text-base font-black tracking-wider"
                    dir="ltr"
                  >
                    {promoCode}
                  </div>
                </div>
                <span
                  style={{
                    backgroundColor: 'var(--ms-primary, #B45309)',
                    color: 'var(--ms-primary-text, #FFFFFF)'
                  }}
                  className="min-h-[36px] min-w-[36px] rounded-xl inline-flex items-center justify-center"
                >
                  <Copy className="w-4 h-4" />
                </span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                step: '01',
                title: 'اختر منتجك المفضل',
                desc: 'تصفح المنتجات، حدد اللون أو المقاس المناسب واضغط على «طلب سريع».'
              },
              {
                step: '02',
                title: 'أدخل معلوماتك وولايتك',
                desc: 'اختر ولايتك من بين 69 ولاية وحدد مكتب التوصيل Stop Desk أو التوصيل للمنزل.'
              },
              {
                step: '03',
                title: 'استلم وادفع عند التسليم',
                desc: 'يصلك طلبك بسرعة أينما كنت في الجزائر وتدفع نقداً بعد معاينة المنتج.'
              }
            ].map((item) => (
              <div
                key={item.step}
                className="p-4 sm:p-5 rounded-2xl bg-[#F8F7F4] border border-[#E8E5DF] space-y-2"
              >
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#1C1917] text-[#F59E0B] text-sm font-black">
                  {item.step}
                </span>
                <h3 className="text-sm sm:text-base font-extrabold text-[#1C1917]">{item.title}</h3>
                <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

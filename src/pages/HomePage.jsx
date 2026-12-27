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
import ProductCard from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

const CATEGORIES = ['الكل', 'ساعات', 'إلكترونيات', 'إكسسوارات', 'أدوات منزلية'];

export default function HomePage() {
  const { searchQuery, setSearchQuery, showToast } = useStore();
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

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'الكل' || product.category === selectedCategory;
      const matchesQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [products, selectedCategory, searchQuery]);

  const handleCopyPromo = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText('WELCOME10');
      }
      showToast('تم نسخ كود الخصم WELCOME10 — استخدمه عند إتمام الطلب!', 'success');
    } catch {
      showToast('كود الخصم: WELCOME10 (خصم 10%)', 'info');
    }
  };

  return (
    <div className="space-y-8 sm:space-y-12 pb-6">
      {/* LOCKED DARK GOLD HERO BANNER */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#272017] via-[#1C1917] to-[#12100E] text-[#FFFFFF]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#F59E0B]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-[#B45309]/20 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
          <div className="max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#B45309]/25 border border-[#F59E0B]/40 text-[#FDE68A] text-xs sm:text-sm font-bold">
              <Sparkles className="w-4 h-4 text-[#F59E0B] shrink-0" />
              <span>MAASSEM STORE • متجر معصم الرسمي في الجزائر</span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black leading-tight tracking-tight">
              أناقة وجودة مختارة بعناية،{' '}
              <span className="text-[#F59E0B]">وتوصيل سريع إلى 69 ولاية</span>
            </h1>

            <p className="text-sm sm:text-base text-stone-300 leading-relaxed max-w-2xl">
              اطلب بثقة تامة من متجر معصم بدون بطاقة بنكية — عاين منتجك قبل الدفع واستفد من خصم
              ترحيبي 10% باستخدام الكود <strong className="text-[#F59E0B]">WELCOME10</strong>.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#catalog"
                className="min-h-[48px] px-6 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-[#FFFFFF] text-sm sm:text-base font-extrabold inline-flex items-center gap-2 shadow-lg shadow-black/25 transition-colors"
              >
                <span>تصفح العروض الآن</span>
                <ArrowDown className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={handleCopyPromo}
                className="min-h-[48px] px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-[#FDE68A] text-xs sm:text-sm font-bold inline-flex items-center gap-2 backdrop-blur-md transition-colors"
              >
                <Tag className="w-4 h-4 text-[#F59E0B]" />
                <span>نسخ كود WELCOME10</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-3">
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/[0.06] border border-white/10 backdrop-blur-md">
                <Truck className="w-4 h-4 text-[#F59E0B] shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-stone-100">توصيل إلى 69 ولاية</span>
              </div>
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/[0.06] border border-white/10 backdrop-blur-md">
                <Banknote className="w-4 h-4 text-[#F59E0B] shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-stone-100">دفع نقداً عند الاستلام</span>
              </div>
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/[0.06] border border-white/10 backdrop-blur-md">
                <RotateCcw className="w-4 h-4 text-[#F59E0B] shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-stone-100">ضمان استبدال 7 أيام</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST / FEATURES STRIP */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              icon: Truck,
              title: 'مكتب التوصيل والمنزل',
              desc: 'اختر Stop Desk أو التوصيل لباب المنزل'
            },
            {
              icon: ShieldCheck,
              title: 'معاينة قبل الدفع',
              desc: 'تأكد من جودة منتجك فور استلامه'
            },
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
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="p-3.5 sm:p-4 rounded-2xl bg-[#FFFFFF] border border-[#E8E5DF] flex items-start gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] flex items-center justify-center shrink-0">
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
          {CATEGORIES.map((category) => {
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
              className="min-h-[44px] px-5 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-[#FFFFFF] text-sm font-bold inline-flex items-center gap-2"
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

      {/* HOW TO ORDER IN 3 STEPS + WELCOME10 PROMO */}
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

            <button
              type="button"
              onClick={handleCopyPromo}
              className="p-3.5 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] hover:border-[#B45309] transition-colors flex items-center justify-between sm:justify-start gap-3 text-right"
            >
              <div>
                <div className="text-[11px] font-bold text-[#92400E]">كود خصم ترحيبي 10%</div>
                <div className="text-base font-black text-[#B45309] tracking-wider" dir="ltr">
                  WELCOME10
                </div>
              </div>
              <span className="min-h-[36px] min-w-[36px] rounded-xl bg-[#B45309] text-white inline-flex items-center justify-center">
                <Copy className="w-4 h-4" />
              </span>
            </button>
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
                desc: 'اختر ولايتك من بين 69 ولاية، حدد Stop Desk أو المنزل، وأضف كود WELCOME10.'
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

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Image as ImageIcon,
  ImagePlus,
  Link2,
  Loader2,
  Package,
  PackageX,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X
} from 'lucide-react';
import {
  deleteProductAdmin,
  deleteTrendingCatalog75Admin,
  formatDzd,
  getAllProductsAdmin,
  importTrendingCatalog75Admin,
  saveProductAdmin,
  seedInitialData,
  toggleProductActiveAdmin,
  toggleProductStockAdmin,
  updateTrendingImagesOnlyAdmin
} from '../../services/storeService';
import {
  isCloudinaryConfigured,
  uploadImageToCloudinary
} from '../../services/cloudinaryService';
import {
  TRENDING_CATEGORIES,
  TRENDING_SEED_BATCH
} from '../../data/trendingElectronics75';
import { useStore } from '../../context/StoreContext';
import { handleProductImageError } from '../../utils/fallbackImage';

const CATEGORIES = [
  ...TRENDING_CATEGORIES,
  'ساعات',
  'إلكترونيات',
  'إكسسوارات',
  'أدوات منزلية'
];

const EMPTY_FORM = {
  id: '',
  name: '',
  shortName: '',
  category: 'السماعات والصوتيات',
  price: '',
  oldPrice: '',
  stock: '15',
  badge: '',
  description: '',
  colorsText: '',
  sizesText: '',
  images: [],
  active: true
};

export default function AdminProductsTab() {
  const { showToast, refreshStoreSettings } = useStore();
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading');
  const [isSeeding, setIsSeeding] = useState(false);
  const [batchBusy, setBatchBusy] = useState(''); // '' | 'import' | 'images' | 'delete'
  const [confirmDeleteBatch, setConfirmDeleteBatch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [manualImageUrl, setManualImageUrl] = useState('');
  const [uploadState, setUploadState] = useState({ active: false, label: '', percent: 0, error: '' });
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadProducts = async () => {
    setStatus('loading');
    try {
      const list = await getAllProductsAdmin();
      setProducts(list);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const trendingCount = useMemo(
    () => products.filter((p) => p.seedBatch === TRENDING_SEED_BATCH).length,
    [products]
  );

  const visibleProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? products.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.id.toLowerCase().includes(q)
        )
      : products;
    return [...list].sort((a, b) => {
      const aIn = a.inStock !== false ? 1 : 0;
      const bIn = b.inStock !== false ? 1 : 0;
      return bIn - aIn;
    });
  }, [products, searchQuery]);

  const handleSeedInitial = async () => {
    setIsSeeding(true);
    try {
      const res = await seedInitialData();
      showToast(
        `تمت تهيئة Firestore بنجاح: ${res.productsCount} منتجات + ${res.wilayasCount} ولاية + الإعدادات الافتراضية!`,
        'success'
      );
      await Promise.all([loadProducts(), refreshStoreSettings()]);
    } catch (err) {
      showToast(err.message || 'فشلت تهيئة البيانات الأولية.', 'error');
    } finally {
      setIsSeeding(false);
    }
  };

  const handleImportTrending75 = async () => {
    setBatchBusy('import');
    try {
      const res = await importTrendingCatalog75Admin();
      showToast(
        `تم استيراد ${res.imported} جهازاً بنجاح${res.skipped > 0 ? ` (مع الحفاظ على ${res.skipped} منتجاً معدّلاً يدوياً)` : ''}!`,
        'success'
      );
      await loadProducts();
    } catch (err) {
      showToast(err.message || 'تعذر استيراد كتالوج الأجهزة الـ 75.', 'error');
    } finally {
      setBatchBusy('');
    }
  };

  const handleUpdateTrendingImages = async () => {
    setBatchBusy('images');
    try {
      const res = await updateTrendingImagesOnlyAdmin();
      showToast(
        res.updated > 0
          ? `تم تحديث صور ${res.updated} جهازاً بنجاح دون المساس بتعديلاتك.`
          : 'لا توجد أجهزة مستوردة لتحديث صورها — اضغط استيراد 75 جهاز أولاً.',
        res.updated > 0 ? 'success' : 'info'
      );
      await loadProducts();
    } catch (err) {
      showToast(err.message || 'تعذر تحديث صور الكتالوج.', 'error');
    } finally {
      setBatchBusy('');
    }
  };

  const handleDeleteTrending75 = async () => {
    setBatchBusy('delete');
    try {
      const res = await deleteTrendingCatalog75Admin();
      showToast(`تم حذف ${res.deleted} منتجاً من الكتالوج المستورد فقط.`, 'info');
      setConfirmDeleteBatch(false);
      await loadProducts();
    } catch (err) {
      showToast(err.message || 'تعذر حذف الكتالوج المستورد.', 'error');
    } finally {
      setBatchBusy('');
    }
  };

  const openCreateForm = () => {
    setForm(EMPTY_FORM);
    setManualImageUrl('');
    setUploadState({ active: false, label: '', percent: 0, error: '' });
    setIsFormOpen(true);
  };

  const openEditForm = (prod) => {
    setForm({
      id: prod.id,
      name: prod.name || '',
      shortName: prod.shortName || '',
      category: prod.category || 'السماعات والصوتيات',
      price: String(prod.price ?? ''),
      oldPrice: String(prod.oldPrice ?? ''),
      stock: String(prod.stock ?? 0),
      badge: prod.badge || '',
      description: prod.description || '',
      colorsText: (prod.variants?.colors || []).join('، '),
      sizesText: (prod.variants?.sizes || []).join('، '),
      images: prod.images?.length ? [...prod.images] : prod.image ? [prod.image] : [],
      active: prod.active !== false
    });
    setManualImageUrl('');
    setUploadState({ active: false, label: '', percent: 0, error: '' });
    setIsFormOpen(true);
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploadState({ active: true, label: 'جاري تحضير الصور...', percent: 15, error: '' });
    const uploadedUrls = [];

    try {
      for (const file of files) {
        const result = await uploadImageToCloudinary(file, (progress) => {
          setUploadState({
            active: true,
            label: progress.label,
            percent: progress.percent,
            error: ''
          });
        });
        uploadedUrls.push(result.url);
      }

      setForm((prev) => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls]
      }));
      setUploadState({ active: false, label: 'تم رفع الصور بنجاح', percent: 100, error: '' });
      showToast(`تم ضغط ورفع ${uploadedUrls.length} صورة بنجاح`, 'success');
    } catch (err) {
      setUploadState({
        active: false,
        label: '',
        percent: 0,
        error: err.message || 'فشل رفع الصورة.'
      });
    } finally {
      e.target.value = '';
    }
  };

  const handleAddManualUrl = () => {
    const trimmed = manualImageUrl.trim();
    if (!trimmed) return;
    if (!/^https?:\/\/|^\/products\/|^\.?\/catalog\//i.test(trimmed)) {
      setUploadState((prev) => ({
        ...prev,
        error: 'يرجى إدخال رابط صورة صالح يبدأ بـ https:// أو /products/'
      }));
      return;
    }
    setForm((prev) => ({ ...prev, images: [...prev.images, trimmed] }));
    setManualImageUrl('');
    setUploadState((prev) => ({ ...prev, error: '' }));
  };

  const handleRemoveImage = (index) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || Number(form.price) <= 0) {
      showToast('يرجى إدخال اسم المنتج وسعر صالح بالدينار الجزائري.', 'error');
      return;
    }

    const splitVariants = (raw) =>
      String(raw || '')
        .split(/[,،]/)
        .map((s) => s.trim())
        .filter(Boolean);

    setIsSaving(true);
    try {
      const saved = await saveProductAdmin({
        id: form.id || undefined,
        name: form.name,
        shortName: form.shortName || form.name,
        category: form.category,
        price: Number(form.price),
        oldPrice: Number(form.oldPrice) || 0,
        stock: Number(form.stock) || 0,
        badge: form.badge,
        description: form.description,
        active: form.active,
        images: form.images,
        variants: {
          colors: splitVariants(form.colorsText),
          sizes: splitVariants(form.sizesText)
        }
      });

      setProducts((prev) => {
        const exists = prev.some((p) => p.id === saved.id);
        return exists ? prev.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...prev];
      });
      setIsFormOpen(false);
      showToast(form.id ? 'تم تحديث المنتج بنجاح' : 'تمت إضافة المنتج بنجاح', 'success');
    } catch (err) {
      showToast(err.message || 'تعذر حفظ المنتج.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async (prod) => {
    const next = !prod.active;
    try {
      await toggleProductActiveAdmin(prod.id, next);
      setProducts((prev) =>
        prev.map((p) => (p.id === prod.id ? { ...p, active: next } : p))
      );
      showToast(next ? 'تم تفعيل ظهور المنتج في المتجر' : 'تم إخفاء المنتج من المتجر', 'info');
    } catch (err) {
      showToast(err.message || 'تعذر تحديث حالة المنتج.', 'error');
    }
  };

  const handleToggleStock = async (prod) => {
    const nextInStock = !(prod.inStock !== false);
    try {
      await toggleProductStockAdmin(prod.id, nextInStock);
      setProducts((prev) =>
        prev.map((p) =>
          p.id === prod.id
            ? {
                ...p,
                inStock: nextInStock,
                stock: nextInStock ? 10 : 0,
                availabilityLabel: nextInStock ? '' : 'نفدت الدفعة — قريباً',
                manuallyEdited: true
              }
            : p
        )
      );
      showToast(
        nextInStock
          ? `تم تحويل «${prod.shortName || prod.name}» إلى متوفر الآن`
          : `تم تحويل «${prod.shortName || prod.name}» إلى نفدت الدفعة — قريباً`,
        'success'
      );
    } catch (err) {
      showToast(err.message || 'تعذر تحديث توفر المنتج.', 'error');
    }
  };

  const handleDeleteProduct = async () => {
    if (!deleteTarget) return;
    try {
      await deleteProductAdmin(deleteTarget.id);
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      showToast('تم حذف المنتج بنجاح', 'info');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || 'تعذر حذف المنتج.', 'error');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-black text-[#1C1917]">إدارة المنتجات ({products.length})</h2>
          <p className="text-xs text-[#57534E]">أضف منتجات جديدة أو استورد كتالوج الأجهزة الترند بضغطة زر.</p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="min-h-[44px] px-4 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-[#FFFFFF] text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة منتج</span>
        </button>
      </div>

      {/* Trending 75 Electronics Batch Importer Panel */}
      <div className="p-4 rounded-2xl bg-[#FFFFFF] border border-[#E8E5DF] space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-black text-[#1C1917]">
              <Sparkles className="w-4 h-4 text-[#B45309]" />
              <span>الكتالوج الترند — 75 جهازاً</span>
            </div>
            <p className="text-[11px] sm:text-xs text-[#57534E]">
              استورد 75 جهازاً إلكترونياً مطلوباً في الجزائر بحالة «نفدت الدفعة — قريباً» لقياس الطلب
              عبر واتساب، مع الحفاظ تلقائياً على أي منتج قمت بتعديله.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[11px] font-extrabold text-[#B45309] shrink-0">
            مستورد: {trendingCount} / 75
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={handleImportTrending75}
            disabled={Boolean(batchBusy)}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#1C1917] hover:bg-[#272017] disabled:opacity-60 text-[#FFFFFF] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            {batchBusy === 'import' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4 text-[#F59E0B]" />
            )}
            <span>استيراد 75 جهاز دفعة واحدة</span>
          </button>

          <button
            type="button"
            onClick={handleUpdateTrendingImages}
            disabled={Boolean(batchBusy) || trendingCount === 0}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] hover:bg-[#EAE6DF] disabled:opacity-50 text-[#1C1917] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            {batchBusy === 'images' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ImageIcon className="w-4 h-4 text-[#B45309]" />
            )}
            <span>تحديث الصور فقط</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmDeleteBatch(true)}
            disabled={Boolean(batchBusy) || trendingCount === 0}
            className="min-h-[44px] px-3.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 disabled:opacity-50 text-red-700 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>حذف الكتالوج المستورد (75)</span>
          </button>
        </div>
      </div>

      {/* One-click Seed Button when Firestore products collection is empty */}
      {status === 'ready' && products.length === 0 && (
        <div className="p-5 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] space-y-3 text-center">
          <Database className="w-8 h-8 text-[#B45309] mx-auto" />
          <div className="space-y-1">
            <h3 className="text-sm font-black text-[#1C1917]">قاعدة البيانات فارغة حالياً</h3>
            <p className="text-xs text-[#57534E]">
              اضغط الزر أدناه لتهيئة Firestore بـ 8 منتجات جاهزة + جميع الـ 69 ولاية الجزائرية +
              الإعدادات الافتراضية بضغطة واحدة.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSeedInitial}
            disabled={isSeeding}
            className="min-h-[48px] px-5 rounded-xl bg-[#B45309] hover:bg-[#92400E] disabled:opacity-60 text-[#FFFFFF] text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2"
          >
            {isSeeding ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Database className="w-4 h-4" />
            )}
            <span>تهيئة البيانات الأولية (8 منتجات + 69 ولاية)</span>
          </button>
        </div>
      )}

      {/* Search bar for products */}
      {status === 'ready' && products.length > 0 && (
        <div className="relative">
          <Search className="w-4 h-4 text-[#57534E] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث بالاسم أو الفئة أو الرمز (trend-01)..."
            className="w-full min-h-[44px] pr-10 pl-3 rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] text-xs sm:text-sm text-[#1C1917] placeholder:text-[#57534E]"
          />
        </div>
      )}

      {status === 'loading' && (
        <div className="py-12 flex items-center justify-center gap-2 text-sm text-[#57534E]">
          <Loader2 className="w-5 h-5 animate-spin text-[#B45309]" />
          <span>جاري تحميل المنتجات...</span>
        </div>
      )}

      {status === 'error' && (
        <div className="p-6 rounded-2xl bg-[#FFFFFF] border border-red-200 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-red-600 mx-auto" />
          <p className="text-sm font-bold text-[#1C1917]">تعذر تحميل المنتجات من Firestore.</p>
          <button
            type="button"
            onClick={loadProducts}
            className="min-h-[44px] px-4 rounded-xl bg-[#B45309] text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-4 h-4" />
            <span>إعادة المحاولة</span>
          </button>
        </div>
      )}

      {status === 'ready' && visibleProducts.length > 0 && (
        <div className="space-y-2.5">
          {visibleProducts.map((prod) => {
            const isInStock = prod.inStock !== false;
            return (
              <div
                key={prod.id}
                className="p-3.5 rounded-2xl bg-[#FFFFFF] border border-[#E8E5DF] space-y-2.5"
              >
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-xl bg-[#EAE6DF] p-1.5 shrink-0 flex items-center justify-center overflow-hidden">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      loading="lazy"
                      onError={(e) => handleProductImageError(e, prod)}
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <h3 className="text-xs sm:text-sm font-extrabold text-[#1C1917] truncate">
                      {prod.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="font-black text-[#B45309]">{formatDzd(prod.price)}</span>
                      <span className="px-2 py-0.5 rounded-md bg-[#F8F7F4] border border-[#E8E5DF] text-[10px] sm:text-[11px] font-bold text-[#57534E]">
                        {prod.category}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-bold ${
                          isInStock
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {isInStock ? `متوفر (${prod.stock})` : 'نفدت الدفعة'}
                      </span>
                      {!prod.active && (
                        <span className="px-2 py-0.5 rounded-md bg-stone-200 text-stone-600 text-[10px] font-bold">
                          مخفي
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-[#F2EFE9]">
                  <button
                    type="button"
                    onClick={() => handleToggleStock(prod)}
                    className={`flex-1 min-h-[44px] px-3 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 border transition-colors ${
                      isInStock
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                        : 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E] hover:bg-[#FEF3C7]'
                    }`}
                  >
                    {isInStock ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>متوفر (اضغط لتحويله لنفدت الدفعة)</span>
                      </>
                    ) : (
                      <>
                        <PackageX className="w-4 h-4 shrink-0" />
                        <span>نفدت الدفعة (اضغط لتوفيره الآن)</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(prod)}
                      aria-label={prod.active ? 'إخفاء المنتج' : 'تفعيل المنتج'}
                      className="min-h-[44px] min-w-[44px] rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] hover:bg-[#EAE6DF] inline-flex items-center justify-center text-[#1C1917]"
                    >
                      {prod.active ? (
                        <Eye className="w-4 h-4 text-[#059669]" />
                      ) : (
                        <EyeOff className="w-4 h-4 text-[#57534E]" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditForm(prod)}
                      aria-label="تعديل المنتج"
                      className="min-h-[44px] min-w-[44px] rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] hover:bg-[#EAE6DF] inline-flex items-center justify-center text-[#B45309]"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(prod)}
                      aria-label="حذف المنتج"
                      className="min-h-[44px] min-w-[44px] rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 inline-flex items-center justify-center text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
        >
          <div className="fixed inset-0 bg-[#1C1917]/60" onClick={() => setIsFormOpen(false)} />
          <div className="relative z-10 w-full max-w-xl bg-[#FFFFFF] rounded-2xl border border-[#E8E5DF] shadow-2xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="px-4 py-3.5 border-b border-[#E8E5DF] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-[#B45309]" />
                <h3 className="text-base font-black text-[#1C1917]">
                  {form.id ? 'تعديل المنتج' : 'إضافة منتج جديد'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                aria-label="إغلاق"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl hover:bg-[#F8F7F4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-4 overflow-y-auto space-y-3.5">
              {/* Images Upload (Cloudinary + Direct URL fallback) */}
              <div className="p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E8E5DF] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#1C1917]">صور المنتج (WebP)</span>
                  <span className="text-[11px] font-bold text-[#57534E]">
                    {isCloudinaryConfigured ? 'Cloudinary متصل' : 'Cloudinary غير مضبوط — رابط مباشر متاح'}
                  </span>
                </div>

                <label className="min-h-[46px] px-3.5 rounded-xl border border-dashed border-[#B45309] bg-[#FFFBEB] hover:bg-[#FDE68A]/35 text-[#92400E] text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-colors">
                  <ImagePlus className="w-4 h-4" />
                  <span>اختر صور من معرض الهاتف (ضغط تلقائي WebP)</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileUpload}
                    disabled={uploadState.active}
                    className="hidden"
                  />
                </label>

                {uploadState.active && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold text-[#B45309]">
                      <span>{uploadState.label}</span>
                      <span>{uploadState.percent}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#EAE6DF] overflow-hidden">
                      <div
                        className="h-full bg-[#B45309] transition-all"
                        style={{ width: `${uploadState.percent}%` }}
                      />
                    </div>
                  </div>
                )}

                {uploadState.error && (
                  <p className="text-xs font-bold text-red-600 flex items-start gap-1">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{uploadState.error}</span>
                  </p>
                )}

                <div className="flex gap-2">
                  <input
                    type="url"
                    dir="ltr"
                    value={manualImageUrl}
                    onChange={(e) => setManualImageUrl(e.target.value)}
                    placeholder="أو الصق رابط صورة مباشر https://..."
                    className="flex-1 min-h-[42px] px-3 rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddManualUrl}
                    className="min-h-[42px] px-3 rounded-xl bg-[#1C1917] text-white text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    <span>إضافة</span>
                  </button>
                </div>

                {form.images.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {form.images.map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className="relative w-16 h-16 rounded-xl bg-[#EAE6DF] border border-[#E8E5DF] p-1"
                      >
                        <img
                          src={url}
                          alt={`صورة ${idx + 1}`}
                          className="w-full h-full object-contain rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          aria-label="حذف الصورة"
                          className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-red-600 text-white inline-flex items-center justify-center"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold mb-1">اسم المنتج *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">السعر (د.ج) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">السعر القديم (اختياري)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.oldPrice}
                    onChange={(e) => setForm({ ...form, oldPrice: e.target.value })}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">الفئة</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm font-bold"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">الكمية في المخزون</label>
                  <input
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">الألوان (مفصولة بفاصلة)</label>
                  <input
                    type="text"
                    value={form.colorsText}
                    onChange={(e) => setForm({ ...form, colorsText: e.target.value })}
                    placeholder="أسود، ذهبي، فضي"
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">المقاسات (مفصولة بفاصلة)</label>
                  <input
                    type="text"
                    value={form.sizesText}
                    onChange={(e) => setForm({ ...form, sizesText: e.target.value })}
                    placeholder="45 ملم، 49 ملم"
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold mb-1">الوصف بالعربية</label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full p-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm"
                  />
                </div>

                <label className="sm:col-span-2 flex items-center gap-2.5 text-xs font-extrabold text-[#1C1917] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(e) => setForm({ ...form, active: e.target.checked })}
                    className="w-5 h-5 accent-[#B45309]"
                  />
                  <span>عرض المنتج للزبائن في المتجر (نشط)</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isSaving || uploadState.active}
                className="w-full min-h-[48px] rounded-xl bg-[#B45309] hover:bg-[#92400E] disabled:opacity-60 text-[#FFFFFF] text-sm font-extrabold inline-flex items-center justify-center gap-2"
              >
                {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{form.id ? 'حفظ التعديلات' : 'نشر المنتج الآن'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Product Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-[#1C1917]/60"
            onClick={() => setDeleteTarget(null)}
          />
          <div className="relative z-10 w-full max-w-sm bg-[#FFFFFF] rounded-2xl border border-[#E8E5DF] p-5 space-y-4 shadow-2xl">
            <h3 className="text-base font-black text-[#1C1917]">تأكيد حذف المنتج</h3>
            <p className="text-xs sm:text-sm text-[#57534E]">
              هل أنت متأكد من حذف <strong>{deleteTarget.name}</strong>؟
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="min-h-[44px] rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-xs font-bold"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleDeleteProduct}
                className="min-h-[44px] rounded-xl bg-red-600 hover:bg-red-700 text-[#FFFFFF] text-xs font-extrabold"
              >
                نعم، احذف
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Imported 75-Item Batch Confirmation Modal */}
      {confirmDeleteBatch && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-[#1C1917]/60"
            onClick={() => !batchBusy && setConfirmDeleteBatch(false)}
          />
          <div className="relative z-10 w-full max-w-sm bg-[#FFFFFF] rounded-2xl border border-[#E8E5DF] p-5 space-y-4 shadow-2xl">
            <h3 className="text-base font-black text-[#1C1917]">
              حذف الكتالوج المستورد ({trendingCount} جهاز)
            </h3>
            <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
              سيتم حذف المنتجات المستوردة من دفعة{' '}
              <strong dir="ltr">trending-electronics-75</strong> فقط، ولن يتم المساس بمنتجاتك
              الخاصة الأخرى.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={Boolean(batchBusy)}
                onClick={() => setConfirmDeleteBatch(false)}
                className="min-h-[44px] rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-xs font-bold"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={Boolean(batchBusy)}
                onClick={handleDeleteTrending75}
                className="min-h-[44px] rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-[#FFFFFF] text-xs font-extrabold inline-flex items-center justify-center gap-1.5"
              >
                {batchBusy === 'delete' && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>نعم، احذف الدفعة</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

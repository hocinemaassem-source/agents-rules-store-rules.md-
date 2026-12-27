import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Database,
  Loader2,
  MapPin,
  RefreshCw,
  Save,
  Search
} from 'lucide-react';
import {
  bulkUpdateWilayaRatesAdmin,
  getAllWilayasAdmin,
  seedInitialData,
  updateWilayaRateAdmin
} from '../../services/storeService';
import { useStore } from '../../context/StoreContext';

export default function AdminShippingTab() {
  const { showToast } = useStore();
  const [wilayas, setWilayas] = useState([]);
  const [status, setStatus] = useState('loading');
  const [search, setSearch] = useState('');
  const [savingCode, setSavingCode] = useState(null);
  const [isBulkSaving, setIsBulkSaving] = useState(false);
  const [bulkDesk, setBulkDesk] = useState('');
  const [bulkHome, setBulkHome] = useState('');
  const [bulkScope, setBulkScope] = useState('59_69'); // '59_69' | 'all'

  const loadWilayas = async () => {
    setStatus('loading');
    try {
      const list = await getAllWilayasAdmin();
      setWilayas(list);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => {
    loadWilayas();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return wilayas;
    return wilayas.filter(
      (w) => w.code.includes(q) || w.name_ar.toLowerCase().includes(q)
    );
  }, [wilayas, search]);

  const handleFieldChange = (code, field, value) => {
    setWilayas((prev) =>
      prev.map((w) => (w.code === code ? { ...w, [field]: value } : w))
    );
  };

  const handleSaveOne = async (wilaya) => {
    setSavingCode(wilaya.code);
    try {
      await updateWilayaRateAdmin(wilaya.code, {
        name_ar: wilaya.name_ar,
        desk_price: Number(wilaya.desk_price) || 0,
        home_price: Number(wilaya.home_price) || 0,
        active: wilaya.active
      });
      showToast(`تم حفظ تسعيرة ${wilaya.code} - ${wilaya.name_ar}`, 'success');
    } catch (err) {
      showToast(err.message || 'تعذر حفظ التسعيرة.', 'error');
    } finally {
      setSavingCode(null);
    }
  };

  const handleBulkApply = async () => {
    const deskVal = bulkDesk !== '' ? Number(bulkDesk) : null;
    const homeVal = bulkHome !== '' ? Number(bulkHome) : null;
    if (deskVal === null && homeVal === null) {
      showToast('أدخل سعر المكتب أو سعر المنزل للتحديث الجماعي.', 'info');
      return;
    }

    const targets = wilayas
      .filter((w) => (bulkScope === '59_69' ? Number(w.code) >= 59 : true))
      .map((w) => ({
        ...w,
        desk_price: deskVal !== null ? deskVal : w.desk_price,
        home_price: homeVal !== null ? homeVal : w.home_price
      }));

    if (targets.length === 0) return;

    setIsBulkSaving(true);
    try {
      await bulkUpdateWilayaRatesAdmin(targets);
      setWilayas((prev) =>
        prev.map((w) => {
          const updated = targets.find((t) => t.code === w.code);
          return updated || w;
        })
      );
      setBulkDesk('');
      setBulkHome('');
      showToast(`تم تحديث تسعيرة ${targets.length} ولاية دفعة واحدة`, 'success');
    } catch (err) {
      showToast(err.message || 'تعذر التحديث الجماعي.', 'error');
    } finally {
      setIsBulkSaving(false);
    }
  };

  const handleSeed = async () => {
    setIsBulkSaving(true);
    try {
      await seedInitialData();
      showToast('تمت تهيئة جميع الـ 69 ولاية في Firestore بنجاح!', 'success');
      await loadWilayas();
    } catch (err) {
      showToast(err.message || 'فشلت التهيئة.', 'error');
    } finally {
      setIsBulkSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-black text-[#1C1917]">أسعار التوصيل (69 ولاية)</h2>
        <p className="text-xs text-[#57534E]">
          عدّل سعر مكتب التوصيل (Stop Desk) وسعر المنزل لكل ولاية مع تفعيل أو إيقاف التوصيل.
        </p>
      </div>

      {/* Bulk Update Helper */}
      {status === 'ready' && wilayas.length > 0 && (
        <div className="p-3.5 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] space-y-2.5">
          <div className="text-xs font-extrabold text-[#92400E]">تحديث جماعي سريع للأسعار</div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <select
              value={bulkScope}
              onChange={(e) => setBulkScope(e.target.value)}
              className="min-h-[44px] px-2.5 rounded-xl border border-[#FDE68A] bg-[#FFFFFF] text-xs font-bold"
            >
              <option value="59_69">الولايات الجديدة (59–69)</option>
              <option value="all">جميع الـ 69 ولاية</option>
            </select>
            <input
              type="number"
              min="0"
              value={bulkDesk}
              onChange={(e) => setBulkDesk(e.target.value)}
              placeholder="سعر المكتب (د.ج)"
              className="min-h-[44px] px-3 rounded-xl border border-[#FDE68A] bg-[#FFFFFF] text-xs"
            />
            <input
              type="number"
              min="0"
              value={bulkHome}
              onChange={(e) => setBulkHome(e.target.value)}
              placeholder="سعر المنزل (د.ج)"
              className="min-h-[44px] px-3 rounded-xl border border-[#FDE68A] bg-[#FFFFFF] text-xs"
            />
            <button
              type="button"
              onClick={handleBulkApply}
              disabled={isBulkSaving}
              className="min-h-[44px] px-3 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-[#FFFFFF] text-xs font-extrabold inline-flex items-center justify-center gap-1.5"
            >
              {isBulkSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              <span>تطبيق جماعي</span>
            </button>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#57534E] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث برقم الولاية (مثلاً 04 أو 59) أو الاسم..."
          className="w-full min-h-[44px] pr-10 pl-3 rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] text-sm focus:outline-none focus:border-[#B45309]"
        />
      </div>

      {status === 'loading' && (
        <div className="py-12 flex items-center justify-center gap-2 text-sm text-[#57534E]">
          <Loader2 className="w-5 h-5 animate-spin text-[#B45309]" />
          <span>جاري تحميل جدول الولايات...</span>
        </div>
      )}

      {status === 'error' && (
        <div className="p-6 rounded-2xl bg-[#FFFFFF] border border-red-200 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-red-600 mx-auto" />
          <p className="text-sm font-bold">تعذر تحميل أسعار التوصيل.</p>
          <button
            type="button"
            onClick={loadWilayas}
            className="min-h-[44px] px-4 rounded-xl bg-[#B45309] text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-4 h-4" />
            <span>إعادة المحاولة</span>
          </button>
        </div>
      )}

      {status === 'ready' && wilayas.length === 0 && (
        <div className="p-6 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] text-center space-y-3">
          <MapPin className="w-8 h-8 text-[#B45309] mx-auto" />
          <p className="text-sm font-extrabold text-[#1C1917]">لا توجد ولايات محفوظة في Firestore بعد</p>
          <button
            type="button"
            onClick={handleSeed}
            disabled={isBulkSaving}
            className="min-h-[44px] px-4 rounded-xl bg-[#B45309] text-white text-xs font-extrabold inline-flex items-center gap-1.5"
          >
            <Database className="w-4 h-4" />
            <span>تهيئة جميع الـ 69 ولاية الآن</span>
          </button>
        </div>
      )}

      {status === 'ready' && filtered.length > 0 && (
        <div className="space-y-2.5">
          {filtered.map((w) => (
            <div
              key={w.code}
              className="p-3.5 rounded-2xl bg-[#FFFFFF] border border-[#E8E5DF] space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-lg bg-[#1C1917] text-[#F59E0B] text-xs font-black">
                    {w.code}
                  </span>
                  <span className="text-sm font-extrabold text-[#1C1917]">{w.name_ar}</span>
                  {Number(w.code) >= 59 && (
                    <span className="px-2 py-0.5 rounded-md bg-[#FFFBEB] border border-[#FDE68A] text-[10px] font-bold text-[#92400E]">
                      قابلة للتخصيص
                    </span>
                  )}
                </div>

                <label className="inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={w.active}
                    onChange={(e) => handleFieldChange(w.code, 'active', e.target.checked)}
                    className="w-4 h-4 accent-[#B45309]"
                  />
                  <span>{w.active ? 'مفعلة' : 'متوقفة'}</span>
                </label>
              </div>

              <div className="grid grid-cols-12 gap-2 items-end">
                <div className="col-span-4">
                  <label className="block text-[11px] font-bold text-[#57534E] mb-1">مكتب (د.ج)</label>
                  <input
                    type="number"
                    min="0"
                    value={w.desk_price}
                    onChange={(e) => handleFieldChange(w.code, 'desk_price', e.target.value)}
                    className="w-full min-h-[42px] px-2.5 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-xs font-bold"
                  />
                </div>
                <div className="col-span-4">
                  <label className="block text-[11px] font-bold text-[#57534E] mb-1">منزل (د.ج)</label>
                  <input
                    type="number"
                    min="0"
                    value={w.home_price}
                    onChange={(e) => handleFieldChange(w.code, 'home_price', e.target.value)}
                    className="w-full min-h-[42px] px-2.5 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-xs font-bold"
                  />
                </div>
                <div className="col-span-4">
                  <button
                    type="button"
                    onClick={() => handleSaveOne(w)}
                    disabled={savingCode === w.code}
                    className="w-full min-h-[42px] px-2 rounded-xl bg-[#1C1917] hover:bg-[#272017] text-[#FFFFFF] text-xs font-extrabold inline-flex items-center justify-center gap-1"
                  >
                    {savingCode === w.code ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Save className="w-3.5 h-3.5 text-[#F59E0B]" />
                    )}
                    <span>حفظ</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

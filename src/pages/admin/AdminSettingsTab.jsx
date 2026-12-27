import React, { useEffect, useState } from 'react';
import { Activity, Loader2, Megaphone, MessageCircle, Save, Tag } from 'lucide-react';
import {
  DEFAULT_STORE_SETTINGS,
  getStoreSettings,
  saveStoreSettingsAdmin
} from '../../services/storeService';
import { useStore } from '../../context/StoreContext';

export default function AdminSettingsTab() {
  const { showToast, refreshStoreSettings } = useStore();
  const [form, setForm] = useState(DEFAULT_STORE_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setIsLoading(true);
      const loaded = await getStoreSettings();
      if (mounted) {
        setForm(loaded);
        setIsLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await saveStoreSettingsAdmin(form);
      await refreshStoreSettings();
      showToast('تم حفظ إعدادات المتجر وتحديث البيكسل بنجاح!', 'success');
    } catch (err) {
      showToast(err.message || 'تعذر حفظ الإعدادات.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-12 flex items-center justify-center gap-2 text-sm text-[#57534E]">
        <Loader2 className="w-5 h-5 animate-spin text-[#B45309]" />
        <span>جاري تحميل الإعدادات...</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h2 className="text-base font-black text-[#1C1917]">إعدادات المتجر والتتبع</h2>
        <p className="text-xs text-[#57534E]">
          تُحفظ الإعدادات مباشرة في <code dir="ltr">store_settings/main</code> وتنعكس فوراً على
          المتجر.
        </p>
      </div>

      <div className="bg-[#FFFFFF] border border-[#E8E5DF] rounded-2xl p-4 space-y-3.5">
        <div>
          <label className="flex items-center gap-1.5 text-xs font-extrabold text-[#1C1917] mb-1.5">
            <MessageCircle className="w-4 h-4 text-[#059669]" />
            <span>رقم واتساب المتجر (بصيغة دولية مثل 2135XXXXXXXX)</span>
          </label>
          <input
            type="text"
            dir="ltr"
            value={form.whatsappNumber}
            onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
            placeholder="213500000000"
            className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm font-bold"
          />
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-xs font-extrabold text-[#1C1917] mb-1.5">
            <Megaphone className="w-4 h-4 text-[#B45309]" />
            <span>نص شريط الإعلانات العلوي</span>
          </label>
          <input
            type="text"
            value={form.announcementText}
            onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
            className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="flex items-center gap-1.5 text-xs font-extrabold text-[#1C1917] mb-1.5">
              <Tag className="w-4 h-4 text-[#B45309]" />
              <span>كود الخصم الفعّال</span>
            </label>
            <input
              type="text"
              dir="ltr"
              value={form.promoCode}
              onChange={(e) => setForm({ ...form, promoCode: e.target.value.toUpperCase() })}
              placeholder="WELCOME10"
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm font-bold uppercase"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[#1C1917] mb-1.5">
              نسبة الخصم (%)
            </label>
            <input
              type="number"
              min="0"
              max="90"
              value={form.promoDiscountPercent}
              onChange={(e) => setForm({ ...form, promoDiscountPercent: Number(e.target.value) })}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm font-bold"
            />
          </div>
        </div>
      </div>

      <div className="bg-[#FFFFFF] border border-[#E8E5DF] rounded-2xl p-4 space-y-3.5">
        <div className="flex items-center gap-2 text-xs font-black text-[#1C1917]">
          <Activity className="w-4 h-4 text-[#B45309]" />
          <span>تتبع الإعلانات (Meta Pixel & TikTok Pixel)</span>
        </div>
        <p className="text-[11px] text-[#57534E] leading-relaxed">
          يتم حقن أكواد التتبع تلقائياً فقط عند إدخال المعرف هنا. يتم إرسال حدث{' '}
          <strong dir="ltr">Purchase</strong> بعد نجاح تسجيل الطلب في قاعدة البيانات فقط.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#1C1917] mb-1.5">Meta Pixel ID</label>
            <input
              type="text"
              dir="ltr"
              value={form.metaPixelId}
              onChange={(e) => setForm({ ...form, metaPixelId: e.target.value })}
              placeholder="مثال: 123456789012345"
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1C1917] mb-1.5">TikTok Pixel ID</label>
            <input
              type="text"
              dir="ltr"
              value={form.tiktokPixelId}
              onChange={(e) => setForm({ ...form, tiktokPixelId: e.target.value })}
              placeholder="مثال: CXXXXXXXXXXXXXXX"
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm font-bold"
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isSaving}
        className="w-full min-h-[50px] rounded-xl bg-[#B45309] hover:bg-[#92400E] disabled:opacity-60 text-[#FFFFFF] text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-sm"
      >
        {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
        <span>حفظ جميع الإعدادات</span>
      </button>
    </form>
  );
}

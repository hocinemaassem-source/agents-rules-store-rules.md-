import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  Eye,
  Loader2,
  MessageCircle,
  Palette,
  RefreshCw,
  RotateCcw,
  Save,
  Tag,
  Type
} from 'lucide-react';
import {
  DEFAULT_STORE_SETTINGS,
  THEME_PRESETS,
  getStoreSettings,
  saveStoreSettingsAdmin
} from '../../services/storeService';
import { useStore } from '../../context/StoreContext';

const SUB_TABS = [
  { id: 'colors', label: 'الألوان', icon: Palette },
  { id: 'texts', label: 'النصوص والأزرار', icon: Type },
  { id: 'promo', label: 'كود الخصم', icon: Tag },
  { id: 'general', label: 'التتبع والواتساب', icon: Activity }
];

const COLOR_FIELDS = [
  { key: 'primaryColor', label: 'اللون الأساسي والأزرار' },
  { key: 'primaryTextColor', label: 'لون نص الزر الأساسي' },
  { key: 'backgroundColor', label: 'خلفية صفحات المتجر' },
  { key: 'heroBgStart', label: 'بداية تدرج الهيرو' },
  { key: 'heroBgEnd', label: 'نهاية تدرج الهيرو' },
  { key: 'heroTextColor', label: 'لون نص الهيرو' },
  { key: 'announcementBg', label: 'خلفية شريط الإعلانات' },
  { key: 'announcementTextColor', label: 'لون نص شريط الإعلانات' }
];

function ToggleRow({ label, checked, onChange, testId }) {
  return (
    <label className="min-h-[44px] flex items-center justify-between gap-3 cursor-pointer select-none">
      <span className="text-xs font-extrabold text-[#1C1917]">{label}</span>
      <input
        type="checkbox"
        data-testid={testId}
        checked={Boolean(checked)}
        onChange={(e) => onChange(e.target.checked)}
        className="w-5 h-5 accent-[#B45309] shrink-0"
      />
    </label>
  );
}

export default function AdminSettingsTab() {
  const { showToast, refreshStoreSettings } = useStore();
  const [subTab, setSubTab] = useState('colors');
  const [form, setForm] = useState(DEFAULT_STORE_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [showResetModal, setShowResetModal] = useState(false);

  const loadSettings = async () => {
    setIsLoading(true);
    try {
      const loaded = await getStoreSettings();
      setForm(loaded);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const applyPreset = (preset) => {
    setForm((prev) => ({
      ...prev,
      primaryColor: preset.primaryColor,
      primaryTextColor: preset.primaryTextColor,
      backgroundColor: preset.backgroundColor,
      heroBgStart: preset.heroBgStart,
      heroBgEnd: preset.heroBgEnd,
      heroTextColor: preset.heroTextColor,
      announcementBg: preset.announcementBg,
      announcementTextColor: preset.announcementTextColor
    }));
    showToast(`تم اختيار قالب "${preset.name}" — اضغط حفظ وتطبيق التعديلات`, 'info');
  };

  const updateTrustPill = (idx, patch) => {
    setForm((prev) => {
      const next = (prev.heroTrustPills || DEFAULT_STORE_SETTINGS.heroTrustPills).map((p, i) =>
        i === idx ? { ...p, ...patch } : p
      );
      return { ...prev, heroTrustPills: next };
    });
  };

  const updateFeatureCard = (idx, patch) => {
    setForm((prev) => {
      const next = (prev.featureCards || DEFAULT_STORE_SETTINGS.featureCards).map((c, i) =>
        i === idx ? { ...c, ...patch } : c
      );
      return { ...prev, featureCards: next };
    });
  };

  const persistSettings = async (payloadToSave, successMsg) => {
    setIsSaving(true);
    setSaveError('');
    try {
      await saveStoreSettingsAdmin(payloadToSave);
      const refreshed = await refreshStoreSettings();
      setForm(refreshed);
      showToast(successMsg, 'success');
    } catch (err) {
      const msg = err?.message || 'تعذر حفظ التعديلات. تحقق من الاتصال وحاول مجدداً.';
      setSaveError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await persistSettings(form, 'تم حفظ وتطبيق تعديلات المتجر بنجاح!');
  };

  const handleConfirmReset = async () => {
    setShowResetModal(false);
    const resetPayload = {
      ...DEFAULT_STORE_SETTINGS,
      whatsappNumber: form.whatsappNumber || DEFAULT_STORE_SETTINGS.whatsappNumber,
      metaPixelId: form.metaPixelId || '',
      tiktokPixelId: form.tiktokPixelId || ''
    };
    await persistSettings(resetPayload, 'تمت استعادة المظهر والنصوص الافتراضية بنجاح');
  };

  if (isLoading) {
    return (
      <div className="py-12 flex items-center justify-center gap-2 text-sm text-[#57534E]">
        <Loader2 className="w-5 h-5 animate-spin text-[#B45309]" />
        <span>جاري تحميل تخصيص المتجر والإعدادات...</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-black text-[#1C1917]">تخصيص المتجر والإعدادات</h2>
          <p className="text-xs text-[#57534E]">
            عدّل الألوان والنصوص والأزرار وكود الخصم مباشرة — تنعكس التغييرات فوراً على المتجر.
          </p>
        </div>
      </div>

      {/* Sub-Tabs Navigation */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {SUB_TABS.map(({ id, label, icon: Icon }) => {
          const active = subTab === id;
          return (
            <button
              key={id}
              type="button"
              data-testid={`customizer-tab-${id}`}
              onClick={() => setSubTab(id)}
              className={`min-h-[44px] px-3.5 rounded-xl text-xs font-extrabold shrink-0 inline-flex items-center gap-1.5 border transition-colors ${
                active
                  ? 'bg-[#1C1917] text-[#FFFFFF] border-[#1C1917]'
                  : 'bg-[#FFFFFF] text-[#57534E] border-[#E8E5DF] hover:text-[#1C1917]'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-[#F59E0B]' : 'text-[#57534E]'}`} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {saveError && (
        <div
          role="alert"
          className="p-3.5 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-between gap-3 text-xs font-bold text-red-700"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{saveError}</span>
          </div>
          <button
            type="submit"
            className="min-h-[36px] px-3 rounded-xl bg-red-600 text-white text-xs font-extrabold inline-flex items-center gap-1 shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>إعادة المحاولة</span>
          </button>
        </div>
      )}

      {/* SUB-TAB 1: COLORS & THEME */}
      {subTab === 'colors' && (
        <div className="space-y-3.5">
          {/* Live Mini Preview */}
          <div className="rounded-2xl overflow-hidden border border-[#E8E5DF] shadow-xs">
            <div
              style={{
                backgroundColor: form.announcementBg,
                color: form.announcementTextColor
              }}
              className="px-3 py-1.5 text-[11px] font-bold text-center truncate"
            >
              {form.announcementText}
            </div>
            <div
              style={{
                backgroundImage: `linear-gradient(135deg, ${form.heroBgStart} 0%, ${form.heroBgEnd} 100%)`,
                color: form.heroTextColor
              }}
              className="p-4 space-y-2"
            >
              <div className="text-xs font-black truncate">{form.heroTitle}</div>
              <span
                style={{
                  backgroundColor: form.primaryColor,
                  color: form.primaryTextColor
                }}
                className="inline-block px-3 py-1 rounded-lg text-[11px] font-extrabold"
              >
                {form.heroCtaLabel}
              </span>
            </div>
            <div
              style={{ backgroundColor: form.backgroundColor }}
              className="px-3 py-2 text-[11px] text-[#57534E] font-bold"
            >
              معاينة سريعة للخلفية والألوان
            </div>
          </div>

          {/* 5 One-Tap Presets */}
          <div className="bg-[#FFFFFF] border border-[#E8E5DF] rounded-2xl p-4 space-y-2.5">
            <h3 className="text-xs font-black text-[#1C1917]">قوالب ألوان جاهزة (ضغطة واحدة)</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {THEME_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  data-testid={`preset-${preset.id}`}
                  onClick={() => applyPreset(preset)}
                  className="min-h-[46px] px-3 py-2 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] hover:border-[#B45309] flex items-center gap-2 text-right transition-colors"
                >
                  <span className="flex -space-x-1 space-x-reverse shrink-0">
                    <span
                      style={{ backgroundColor: preset.heroBgStart }}
                      className="w-4 h-4 rounded-full border border-white"
                    />
                    <span
                      style={{ backgroundColor: preset.primaryColor }}
                      className="w-4 h-4 rounded-full border border-white"
                    />
                  </span>
                  <span className="text-xs font-extrabold text-[#1C1917] truncate">
                    {preset.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Color Pickers */}
          <div className="bg-[#FFFFFF] border border-[#E8E5DF] rounded-2xl p-4 space-y-3">
            <h3 className="text-xs font-black text-[#1C1917]">تخصيص دقيق للألوان</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {COLOR_FIELDS.map(({ key, label }) => (
                <div
                  key={key}
                  className="p-2.5 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] flex items-center justify-between gap-2"
                >
                  <label htmlFor={`color-${key}`} className="text-xs font-bold text-[#1C1917]">
                    {label}
                  </label>
                  <div className="flex items-center gap-2 shrink-0">
                    <span dir="ltr" className="text-[11px] font-mono font-bold text-[#57534E]">
                      {form[key]}
                    </span>
                    <input
                      id={`color-${key}`}
                      data-testid={`color-input-${key}`}
                      type="color"
                      value={form[key] || '#B45309'}
                      onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
                      className="w-10 h-10 rounded-lg border border-[#E8E5DF] bg-transparent cursor-pointer"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: TEXTS, BUTTONS & TOGGLES */}
      {subTab === 'texts' && (
        <div className="space-y-3.5">
          {/* Announcement Bar */}
          <div className="bg-[#FFFFFF] border border-[#E8E5DF] rounded-2xl p-4 space-y-2.5">
            <ToggleRow
              label="إظهار شريط الإعلانات العلوي"
              checked={form.announcementEnabled}
              onChange={(val) => setForm((prev) => ({ ...prev, announcementEnabled: val }))}
              testId="toggle-announcement"
            />
            <input
              type="text"
              data-testid="input-announcement-text"
              value={form.announcementText}
              onChange={(e) => setForm((prev) => ({ ...prev, announcementText: e.target.value }))}
              placeholder="نص شريط الإعلانات العلوي"
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm"
            />
          </div>

          {/* Header Brand */}
          <div className="bg-[#FFFFFF] border border-[#E8E5DF] rounded-2xl p-4 space-y-3">
            <h3 className="text-xs font-black text-[#1C1917]">عنوان الهيدر بجانب الشعار</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-[#57534E] mb-1">العنوان الرئيسي</label>
                <input
                  type="text"
                  value={form.headerBrandTitle}
                  onChange={(e) => setForm((prev) => ({ ...prev, headerBrandTitle: e.target.value }))}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#57534E] mb-1">العنوان الفرعي</label>
                <input
                  type="text"
                  value={form.headerBrandSubtitle}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, headerBrandSubtitle: e.target.value }))
                  }
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm"
                />
              </div>
            </div>
          </div>

          {/* Hero Section */}
          <div className="bg-[#FFFFFF] border border-[#E8E5DF] rounded-2xl p-4 space-y-3">
            <h3 className="text-xs font-black text-[#1C1917]">واجهة الهيرو (Hero)</h3>

            <ToggleRow
              label="إظهار الشارة العلوية للهيرو"
              checked={form.heroBadgeEnabled}
              onChange={(val) => setForm((prev) => ({ ...prev, heroBadgeEnabled: val }))}
              testId="toggle-hero-badge"
            />
            <input
              type="text"
              value={form.heroBadgeText}
              onChange={(e) => setForm((prev) => ({ ...prev, heroBadgeText: e.target.value }))}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm"
            />

            <div>
              <label className="block text-[11px] font-bold text-[#57534E] mb-1">العنوان الرئيسي للهيرو</label>
              <input
                type="text"
                data-testid="input-hero-title"
                value={form.heroTitle}
                onChange={(e) => setForm((prev) => ({ ...prev, heroTitle: e.target.value }))}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm font-bold"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#57534E] mb-1">الوصف أسفل العنوان</label>
              <textarea
                rows={2}
                value={form.heroSubtitle}
                onChange={(e) => setForm((prev) => ({ ...prev, heroSubtitle: e.target.value }))}
                className="w-full p-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm"
              />
            </div>

            <ToggleRow
              label="إظهار زر الإجراء الأساسي (CTA)"
              checked={form.heroCtaEnabled}
              onChange={(val) => setForm((prev) => ({ ...prev, heroCtaEnabled: val }))}
              testId="toggle-hero-cta"
            />
            <input
              type="text"
              value={form.heroCtaLabel}
              onChange={(e) => setForm((prev) => ({ ...prev, heroCtaLabel: e.target.value }))}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm font-bold"
            />
          </div>

          {/* 3 Hero Trust Pills */}
          <div className="bg-[#FFFFFF] border border-[#E8E5DF] rounded-2xl p-4 space-y-3">
            <h3 className="text-xs font-black text-[#1C1917]">شارات الثقة الـ 3 داخل الهيرو</h3>
            {(form.heroTrustPills || DEFAULT_STORE_SETTINGS.heroTrustPills).map((pill, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-[#F8F7F4] border border-[#E8E5DF] space-y-2">
                <ToggleRow
                  label={`شارة الثقة ${idx + 1}`}
                  checked={pill.enabled}
                  onChange={(val) => updateTrustPill(idx, { enabled: val })}
                  testId={`toggle-trust-pill-${idx}`}
                />
                <input
                  type="text"
                  value={pill.text}
                  onChange={(e) => updateTrustPill(idx, { text: e.target.value })}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] text-sm"
                />
              </div>
            ))}
          </div>

          {/* 2 Storefront Feature Cards */}
          <div className="bg-[#FFFFFF] border border-[#E8E5DF] rounded-2xl p-4 space-y-3">
            <h3 className="text-xs font-black text-[#1C1917]">بطاقتا المزايا أسفل الهيرو</h3>
            {(form.featureCards || DEFAULT_STORE_SETTINGS.featureCards).map((card, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-[#F8F7F4] border border-[#E8E5DF] space-y-2">
                <ToggleRow
                  label={`بطاقة الميزة ${idx + 1}`}
                  checked={card.enabled}
                  onChange={(val) => updateFeatureCard(idx, { enabled: val })}
                  testId={`toggle-feature-card-${idx}`}
                />
                <input
                  type="text"
                  value={card.title}
                  onChange={(e) => updateFeatureCard(idx, { title: e.target.value })}
                  placeholder="العنوان"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] text-sm font-bold"
                />
                <input
                  type="text"
                  value={card.desc}
                  onChange={(e) => updateFeatureCard(idx, { desc: e.target.value })}
                  placeholder="الوصف المختصر"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] text-sm"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: PROMO CODE (TOGGLEABLE, OFF BY DEFAULT) */}
      {subTab === 'promo' && (
        <div className="bg-[#FFFFFF] border border-[#E8E5DF] rounded-2xl p-4 space-y-4">
          <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A]">
            <ToggleRow
              label="تفعيل كود الخصم في المتجر والسلة"
              checked={form.promoEnabled}
              onChange={(val) => setForm((prev) => ({ ...prev, promoEnabled: val }))}
              testId="toggle-promo-enabled"
            />
            <p className="text-[11px] text-[#78350F] mt-1">
              عند الإيقاف، يختفي زر نسخ الكود من الهيرو وحقل الكوبون من استمارة الطلب بالكامل.
            </p>
          </div>

          {form.promoEnabled && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-[#1C1917] mb-1.5">
                    كود الخصم
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    data-testid="input-promo-code"
                    value={form.promoCode}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, promoCode: e.target.value.toUpperCase() }))
                    }
                    placeholder="مثال: MAASSEM15"
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm font-bold uppercase"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-[#1C1917] mb-1.5">
                    نسبة الخصم (%)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="90"
                    data-testid="input-promo-discount"
                    value={form.promoDiscountPercent}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        promoDiscountPercent: Math.min(90, Math.max(0, Number(e.target.value) || 0))
                      }))
                    }
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#1C1917] mb-1.5">
                  نص زر الكود في الهيرو
                </label>
                <input
                  type="text"
                  value={form.promoButtonLabel}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, promoButtonLabel: e.target.value }))
                  }
                  placeholder="نسخ الكود"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 4: WHATSAPP & PIXELS */}
      {subTab === 'general' && (
        <div className="space-y-3.5">
          <div className="bg-[#FFFFFF] border border-[#E8E5DF] rounded-2xl p-4 space-y-3">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-extrabold text-[#1C1917] mb-1.5">
                <MessageCircle className="w-4 h-4 text-[#059669]" />
                <span>رقم واتساب المتجر (بصيغة دولية مثل 2136XXXXXXXX)</span>
              </label>
              <input
                type="text"
                dir="ltr"
                value={form.whatsappNumber}
                onChange={(e) => setForm((prev) => ({ ...prev, whatsappNumber: e.target.value }))}
                placeholder="213655252836"
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm font-bold"
              />
            </div>
          </div>

          <div className="bg-[#FFFFFF] border border-[#E8E5DF] rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-black text-[#1C1917]">
              <Activity className="w-4 h-4 text-[#B45309]" />
              <span>تتبع الإعلانات (Meta Pixel & TikTok Pixel)</span>
            </div>
            <p className="text-[11px] text-[#57534E] leading-relaxed">
              يُعطّل البيكسل تلقائياً داخل تطبيق الإدارة ووضع المعاينة حتى لا تتأثر إحصائيات إعلاناتك.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#1C1917] mb-1.5">Meta Pixel ID</label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.metaPixelId}
                  onChange={(e) => setForm((prev) => ({ ...prev, metaPixelId: e.target.value }))}
                  placeholder="123456789012345"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1C1917] mb-1.5">TikTok Pixel ID</label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.tiktokPixelId}
                  onChange={(e) => setForm((prev) => ({ ...prev, tiktokPixelId: e.target.value }))}
                  placeholder="CXXXXXXXXXXXXXXX"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm font-bold"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Primary Action Controls */}
      <div className="space-y-2.5 pt-1">
        <button
          type="submit"
          data-testid="save-customizer-btn"
          disabled={isSaving}
          className="w-full min-h-[50px] rounded-xl bg-[#B45309] hover:bg-[#92400E] disabled:opacity-60 text-[#FFFFFF] text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
        >
          {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          <span>حفظ وتطبيق التعديلات</span>
        </button>

        <div className="grid grid-cols-2 gap-2">
          <Link
            to="/preview"
            data-testid="customizer-preview-link"
            className="min-h-[46px] px-3 rounded-xl bg-[#1C1917] hover:bg-[#272017] text-[#FDE68A] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <Eye className="w-4 h-4 text-[#F59E0B]" />
            <span>معاينة المتجر</span>
          </Link>

          <button
            type="button"
            data-testid="reset-defaults-btn"
            onClick={() => setShowResetModal(true)}
            className="min-h-[46px] px-3 rounded-xl border border-[#E8E5DF] bg-[#FFFFFF] hover:bg-[#F8F7F4] text-[#57534E] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>استعادة المظهر الافتراضي</span>
          </button>
        </div>
      </div>

      {/* Confirmation Dialog for Reset Defaults */}
      {showResetModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-[#1C1917]/60"
            onClick={() => setShowResetModal(false)}
          />
          <div className="relative z-10 w-full max-w-sm bg-[#FFFFFF] rounded-2xl border border-[#E8E5DF] p-5 space-y-4 shadow-2xl">
            <h3 className="text-base font-black text-[#1C1917]">استعادة المظهر الافتراضي</h3>
            <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
              سيتم إعادة الألوان والنصوص وإعدادات كود الخصم إلى القيم الافتراضية لمتجر معصم (مع
              الاحتفاظ برقم الواتساب والبيكسل). هل تريد المتابعة؟
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="min-h-[44px] rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-xs font-bold text-[#1C1917]"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="min-h-[44px] rounded-xl bg-[#B45309] hover:bg-[#92400E] text-[#FFFFFF] text-xs font-extrabold"
              >
                نعم، استعد الافتراضي
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}

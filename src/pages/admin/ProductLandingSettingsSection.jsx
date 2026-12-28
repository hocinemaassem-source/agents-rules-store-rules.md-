import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  HelpCircle,
  Megaphone,
  MessageSquareQuote,
  PackagePlus,
  Plus,
  Trash2
} from 'lucide-react';
import { isAdminApkMode } from '../../lib/nativeBridge';

const PRODUCTION_STORE_ORIGIN = 'https://maassem-store.vercel.app';

function createItemId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export default function ProductLandingSettingsSection({ form, setForm, showToast }) {
  const [isExpanded, setIsExpanded] = useState(Boolean(form?.landingPageEnabled));

  const bundles = Array.isArray(form?.landingBundles) ? form.landingBundles : [];
  const reviews = Array.isArray(form?.landingReviews) ? form.landingReviews : [];
  const faqList = Array.isArray(form?.landingFaq) ? form.landingFaq : [];

  const productId = String(form?.id || '').trim();
  const adUrl = productId ? `${PRODUCTION_STORE_ORIGIN}/p/${productId}` : '';
  const previewHref = productId
    ? isAdminApkMode()
      ? adUrl
      : `/p/${productId}`
    : '';

  const handleCopyLink = async () => {
    if (!adUrl) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(adUrl);
      } else {
        const temp = document.createElement('textarea');
        temp.value = adUrl;
        temp.setAttribute('readonly', '');
        temp.style.position = 'absolute';
        temp.style.left = '-9999px';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      showToast('تم نسخ رابط صفحة الهبوط بنجاح!', 'success');
    } catch {
      showToast(`رابط الإعلان: ${adUrl}`, 'info');
    }
  };

  // Bundles CRUD
  const addBundle = () => {
    setForm((prev) => ({
      ...prev,
      landingBundles: [
        ...(Array.isArray(prev.landingBundles) ? prev.landingBundles : []),
        {
          id: createItemId('bundle'),
          label: '',
          quantity: 2,
          price: '',
          freeShipping: false,
          badge: ''
        }
      ]
    }));
  };

  const updateBundle = (id, patch) => {
    setForm((prev) => ({
      ...prev,
      landingBundles: (prev.landingBundles || []).map((b) =>
        b.id === id ? { ...b, ...patch } : b
      )
    }));
  };

  const removeBundle = (id) => {
    setForm((prev) => ({
      ...prev,
      landingBundles: (prev.landingBundles || []).filter((b) => b.id !== id)
    }));
  };

  // Reviews CRUD
  const addReview = () => {
    setForm((prev) => ({
      ...prev,
      landingReviews: [
        ...(Array.isArray(prev.landingReviews) ? prev.landingReviews : []),
        {
          id: createItemId('review'),
          name: '',
          rating: 5,
          comment: ''
        }
      ]
    }));
  };

  const updateReview = (id, patch) => {
    setForm((prev) => ({
      ...prev,
      landingReviews: (prev.landingReviews || []).map((r) =>
        r.id === id ? { ...r, ...patch } : r
      )
    }));
  };

  const removeReview = (id) => {
    setForm((prev) => ({
      ...prev,
      landingReviews: (prev.landingReviews || []).filter((r) => r.id !== id)
    }));
  };

  // FAQ CRUD
  const addFaq = () => {
    setForm((prev) => ({
      ...prev,
      landingFaq: [
        ...(Array.isArray(prev.landingFaq) ? prev.landingFaq : []),
        {
          id: createItemId('faq'),
          question: '',
          answer: ''
        }
      ]
    }));
  };

  const updateFaq = (id, patch) => {
    setForm((prev) => ({
      ...prev,
      landingFaq: (prev.landingFaq || []).map((f) =>
        f.id === id ? { ...f, ...patch } : f
      )
    }));
  };

  const removeFaq = (id) => {
    setForm((prev) => ({
      ...prev,
      landingFaq: (prev.landingFaq || []).filter((f) => f.id !== id)
    }));
  };

  return (
    <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] overflow-hidden">
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        className="w-full min-h-[50px] px-3.5 py-3 flex items-center justify-between gap-2 text-right hover:bg-[#F3F4F6] transition-colors"
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#FFFBEB] border border-[#D97706]/35 flex items-center justify-center shrink-0">
            <Megaphone className="w-4 h-4 text-[#D97706]" />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-black text-[#111827] truncate">
              إعدادات صفحة الهبوط والإعلان
            </div>
            <div className="text-[11px] font-semibold text-[#6B7280]">
              {form?.landingPageEnabled ? 'مفعّلة للإعلانات المموّلة' : 'اختياري — اضغط للفتح والتخصيص'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {form?.landingPageEnabled && (
            <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-extrabold">
              مفعّل
            </span>
          )}
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-[#6B7280]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#6B7280]" />
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="px-3.5 pb-4 pt-2 border-t border-[#E5E7EB] space-y-4">
          {/* Master Toggles */}
          <div className="bg-[#FFFFFF] rounded-xl border border-[#E5E7EB] p-3 space-y-2.5">
            <label className="min-h-[44px] flex items-center justify-between gap-3 cursor-pointer select-none">
              <span className="text-xs font-extrabold text-[#111827]">
                تفعيل صفحة الهبوط لهذا المنتج
              </span>
              <input
                type="checkbox"
                checked={Boolean(form?.landingPageEnabled)}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, landingPageEnabled: e.target.checked }))
                }
                className="w-5 h-5 accent-[#D97706] shrink-0"
              />
            </label>

            <label className="min-h-[44px] flex items-center justify-between gap-3 cursor-pointer select-none border-t border-[#F3F4F6] pt-2">
              <span className="text-xs font-extrabold text-[#111827]">
                إظهار زر واتساب في صفحة الهبوط
              </span>
              <input
                type="checkbox"
                checked={Boolean(form?.landingShowWhatsapp)}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, landingShowWhatsapp: e.target.checked }))
                }
                className="w-5 h-5 accent-[#D97706] shrink-0"
              />
            </label>
          </div>

          {/* Ready Ad Link Box */}
          {form?.landingPageEnabled && (
            <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#D97706]/50 space-y-2.5">
              <div className="text-xs font-black text-[#B45309]">رابط صفحة الهبوط الجاهز للإعلان</div>
              {productId ? (
                <>
                  <div
                    dir="ltr"
                    className="px-3 py-2 rounded-lg bg-[#FFFFFF] border border-[#E5E7EB] text-xs font-bold text-[#111827] truncate select-all"
                  >
                    {adUrl}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="min-h-[44px] px-3 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-[#FFFFFF] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Copy className="w-4 h-4 shrink-0" />
                      <span>نسخ الرابط</span>
                    </button>
                    <a
                      href={previewHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-3 rounded-xl bg-[#111827] hover:bg-[#1F2937] text-[#FFFFFF] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4 shrink-0 text-[#F59E0B]" />
                      <span>معاينة</span>
                    </a>
                  </div>
                </>
              ) : (
                <p className="text-[11px] font-bold text-[#92400E]">
                  سيظهر رابط الإعلان الجاهز مع زر النسخ والمعاينة فور حفظ المنتج.
                </p>
              )}
            </div>
          )}

          {/* Optional Marketing Title & Video URL */}
          <div className="grid grid-cols-1 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#111827] mb-1">
                عنوان تسويقي خاص (اختياري)
              </label>
              <input
                type="text"
                value={form?.landingMarketingTitle || ''}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, landingMarketingTitle: e.target.value }))
                }
                placeholder="مثال: العرض الأقوى في الجزائر — جودة أصلية وتوصيل سريع!"
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] text-xs sm:text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#111827] mb-1">
                رابط فيديو قصير (اختياري)
              </label>
              <input
                type="url"
                dir="ltr"
                value={form?.landingVideoUrl || ''}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, landingVideoUrl: e.target.value }))
                }
                placeholder="https://..."
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] text-xs sm:text-sm"
              />
            </div>
          </div>

          {/* 1. Quantity Bundles Dynamic List */}
          <div className="bg-[#FFFFFF] rounded-xl border border-[#E5E7EB] p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-black text-[#111827]">
                <PackagePlus className="w-4 h-4 text-[#D97706]" />
                <span>عروض الكميات ({bundles.length})</span>
              </div>
              <button
                type="button"
                onClick={addBundle}
                className="min-h-[38px] px-3 rounded-lg bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#D97706] text-[#B45309] text-xs font-extrabold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة عرض</span>
              </button>
            </div>

            {bundles.length === 0 ? (
              <p className="text-[11px] text-[#6B7280]">
                أضف عروض مثل «اشتري قطعتين واحصل على تخفيض وتوصيل مجاني» لرفع قيمة السلة.
              </p>
            ) : (
              <div className="space-y-2.5">
                {bundles.map((bundle, index) => (
                  <div
                    key={bundle.id || index}
                    className="p-2.5 rounded-xl bg-[#F8F9FA] border border-[#E5E7EB] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold text-[#6B7280]">
                        عرض #{index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeBundle(bundle.id)}
                        aria-label="حذف العرض"
                        className="min-h-[36px] min-w-[36px] rounded-lg bg-red-50 hover:bg-red-100 text-red-600 inline-flex items-center justify-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <input
                      type="text"
                      value={bundle.label || ''}
                      onChange={(e) => updateBundle(bundle.id, { label: e.target.value })}
                      placeholder="وصف العرض (مثال: قطعتان بتخفيض خاص)"
                      className="w-full min-h-[42px] px-3 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] text-xs"
                    />

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        min="1"
                        value={bundle.quantity ?? ''}
                        onChange={(e) => updateBundle(bundle.id, { quantity: e.target.value })}
                        placeholder="الكمية"
                        className="w-full min-h-[42px] px-3 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] text-xs"
                      />
                      <input
                        type="number"
                        min="0"
                        value={bundle.price ?? ''}
                        onChange={(e) => updateBundle(bundle.id, { price: e.target.value })}
                        placeholder="السعر (د.ج)"
                        className="w-full min-h-[42px] px-3 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center">
                      <input
                        type="text"
                        value={bundle.badge || ''}
                        onChange={(e) => updateBundle(bundle.id, { badge: e.target.value })}
                        placeholder="شارة اختيارية (مثال: الأكثر طلباً)"
                        className="w-full min-h-[40px] px-3 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] text-xs"
                      />
                      <label className="min-h-[40px] px-2 flex items-center gap-2 text-xs font-bold text-[#111827] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(bundle.freeShipping)}
                          onChange={(e) =>
                            updateBundle(bundle.id, { freeShipping: e.target.checked })
                          }
                          className="w-4 h-4 accent-[#D97706]"
                        />
                        <span>توصيل مجاني</span>
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 2. Short Customer Reviews Dynamic List */}
          <div className="bg-[#FFFFFF] rounded-xl border border-[#E5E7EB] p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-black text-[#111827]">
                <MessageSquareQuote className="w-4 h-4 text-[#D97706]" />
                <span>آراء الزبائن ({reviews.length})</span>
              </div>
              <button
                type="button"
                onClick={addReview}
                className="min-h-[38px] px-3 rounded-lg bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#D97706] text-[#B45309] text-xs font-extrabold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة رأي</span>
              </button>
            </div>

            {reviews.length === 0 ? (
              <p className="text-[11px] text-[#6B7280]">
                أضف تقييمات قصيرة حقيقية من زبائنك لتعزيز الثقة في صفحة الإعلان.
              </p>
            ) : (
              <div className="space-y-2.5">
                {reviews.map((rev, index) => (
                  <div
                    key={rev.id || index}
                    className="p-2.5 rounded-xl bg-[#F8F9FA] border border-[#E5E7EB] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold text-[#6B7280]">
                        رأي #{index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeReview(rev.id)}
                        aria-label="حذف الرأي"
                        className="min-h-[36px] min-w-[36px] rounded-lg bg-red-50 hover:bg-red-100 text-red-600 inline-flex items-center justify-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={rev.name || ''}
                        onChange={(e) => updateReview(rev.id, { name: e.target.value })}
                        placeholder="الاسم (مثال: أمين من وهران)"
                        className="col-span-2 min-h-[42px] px-3 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] text-xs"
                      />
                      <select
                        value={rev.rating ?? 5}
                        onChange={(e) => updateReview(rev.id, { rating: Number(e.target.value) })}
                        className="min-h-[42px] px-2 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] text-xs font-bold"
                      >
                        {[5, 4, 3, 2, 1].map((stars) => (
                          <option key={stars} value={stars}>
                            {stars} ★
                          </option>
                        ))}
                      </select>
                    </div>

                    <textarea
                      rows={2}
                      value={rev.comment || ''}
                      onChange={(e) => updateReview(rev.id, { comment: e.target.value })}
                      placeholder="التعليق القصير..."
                      className="w-full p-2.5 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] text-xs"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 3. Short FAQ Dynamic List */}
          <div className="bg-[#FFFFFF] rounded-xl border border-[#E5E7EB] p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-black text-[#111827]">
                <HelpCircle className="w-4 h-4 text-[#D97706]" />
                <span>أسئلة شائعة ({faqList.length})</span>
              </div>
              <button
                type="button"
                onClick={addFaq}
                className="min-h-[38px] px-3 rounded-lg bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#D97706] text-[#B45309] text-xs font-extrabold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة سؤال</span>
              </button>
            </div>

            {faqList.length === 0 ? (
              <p className="text-[11px] text-[#6B7280]">
                أجب عن أكثر الأسئلة تكراراً (الضمان، مدة التوصيل، طريقة الاستعمال).
              </p>
            ) : (
              <div className="space-y-2.5">
                {faqList.map((faq, index) => (
                  <div
                    key={faq.id || index}
                    className="p-2.5 rounded-xl bg-[#F8F9FA] border border-[#E5E7EB] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold text-[#6B7280]">
                        سؤال #{index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFaq(faq.id)}
                        aria-label="حذف السؤال"
                        className="min-h-[36px] min-w-[36px] rounded-lg bg-red-50 hover:bg-red-100 text-red-600 inline-flex items-center justify-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <input
                      type="text"
                      value={faq.question || ''}
                      onChange={(e) => updateFaq(faq.id, { question: e.target.value })}
                      placeholder="السؤال..."
                      className="w-full min-h-[42px] px-3 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] text-xs"
                    />

                    <textarea
                      rows={2}
                      value={faq.answer || ''}
                      onChange={(e) => updateFaq(faq.id, { answer: e.target.value })}
                      placeholder="الجواب..."
                      className="w-full p-2.5 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] text-xs"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

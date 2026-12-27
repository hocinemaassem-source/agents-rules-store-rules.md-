import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ClipboardList, MessageCircle, ShieldCheck, Truck } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useStore } from '../context/StoreContext';
import { buildGeneralWhatsAppUrl } from '../services/storeService';

export default function Footer() {
  const { setIsDemoOrdersOpen, storeSettings } = useStore();
  const location = useLocation();
  const homePath = location.pathname.startsWith('/preview') ? '/preview' : '/';
  const whatsappUrl = buildGeneralWhatsAppUrl(storeSettings?.whatsappNumber);

  return (
    <footer className="bg-[#FFFFFF] border-t border-[#E8E5DF] mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <BrandLogo size={46} />
            <div>
              <div className="text-base font-black text-[#1C1917]">MAASSEM STORE</div>
              <div className="text-xs font-bold text-[#57534E]">متجر معصم • الجزائر</div>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
            وجهتك الموثوقة للساعات الفاخرة والإلكترونيات والإكسسوارات المختارة بعناية، مع توصيل سريع
            إلى 69 ولاية والدفع نقداً عند الاستلام.
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-black text-[#1C1917]">روابط سريعة</h3>
          <ul className="space-y-2 text-xs sm:text-sm text-[#57534E]">
            <li>
              <Link to={homePath} className="hover:text-[#B45309] font-semibold transition-colors">
                الرئيسية وتصفح المنتجات
              </Link>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setIsDemoOrdersOpen(true)}
                className="inline-flex items-center gap-1.5 hover:text-[#B45309] font-semibold transition-colors"
              >
                <ClipboardList className="w-4 h-4 text-[#B45309]" />
                <span>سجل طلباتي (النسخة التجريبية)</span>
              </button>
            </li>
            <li>
              <Link to="/admin" className="hover:text-[#B45309] font-semibold transition-colors">
                لوحة الإدارة
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-black text-[#1C1917]">خدمة الزبائن والدعم</h3>
          <div className="space-y-2 text-xs sm:text-sm text-[#57534E]">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#B45309] shrink-0" />
              <span>توصيل لمكتب التوصيل أو باب المنزل عبر 69 ولاية</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#B45309] shrink-0" />
              <span>معاينة قبل الدفع وضمان استبدال لمدة 7 أيام</span>
            </div>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-4 rounded-xl bg-[#059669] hover:bg-[#047857] text-[#FFFFFF] text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>تواصل معنا عبر واتساب</span>
          </a>
        </div>
      </div>

      <div className="border-t border-[#E8E5DF] bg-[#F8F7F4] py-4 px-4 text-center text-xs text-[#57534E]">
        © {new Date().getFullYear()} MAASSEM STORE — متجر معصم. جميع الحقوق محفوظة.
      </div>
    </footer>
  );
}

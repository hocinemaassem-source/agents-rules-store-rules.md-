import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Database, Lock, MapPin, Shield } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';

export default function AdminPlaceholderPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="bg-[#FFFFFF] border border-[#E8E5DF] rounded-3xl p-6 sm:p-10 text-center space-y-6 shadow-sm">
        <div className="flex justify-center">
          <BrandLogo size={64} />
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFFBEB] border border-[#FDE68A] text-xs font-extrabold text-[#B45309]">
          <Lock className="w-3.5 h-3.5" />
          <span>Admin Panel — Coming in Phase 2</span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-[#1C1917]">
            لوحة تحكم متجر معصم — قادمة في المرحلة الثانية
          </h1>
          <p className="text-sm text-[#57534E] max-w-xl mx-auto leading-relaxed">
            تم تجهيز البنية البرمجية وطبقة الخدمات (<code className="px-1.5 py-0.5 rounded bg-[#F8F7F4] border border-[#E8E5DF] text-[#1C1917]">src/services/storeService.js</code>)
            للربط المباشر مع Firebase في المرحلة الثانية بدون إعادة كتابة واجهة المتجر.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-right">
          <div className="p-4 rounded-2xl bg-[#F8F7F4] border border-[#E8E5DF] space-y-1.5">
            <Shield className="w-5 h-5 text-[#B45309]" />
            <h2 className="text-xs font-extrabold text-[#1C1917]">حماية Firebase Auth</h2>
            <p className="text-[11px] text-[#57534E]">تسجيل دخول آمن للإدارة وإدارة الصلاحيات.</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#F8F7F4] border border-[#E8E5DF] space-y-1.5">
            <Database className="w-5 h-5 text-[#B45309]" />
            <h2 className="text-xs font-extrabold text-[#1C1917]">إدارة الطلبات والمنتجات</h2>
            <p className="text-[11px] text-[#57534E]">متابعة الطلبات وتحديث المخزون لحظياً عبر Firestore.</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#F8F7F4] border border-[#E8E5DF] space-y-1.5">
            <MapPin className="w-5 h-5 text-[#B45309]" />
            <h2 className="text-xs font-extrabold text-[#1C1917]">تسعيرة 69 ولاية</h2>
            <p className="text-[11px] text-[#57534E]">تعديل أسعار Stop Desk والمنزل خاصة للولايات 59–69.</p>
          </div>
        </div>

        <div className="pt-2">
          <Link
            to="/"
            className="min-h-[48px] px-6 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-[#FFFFFF] text-sm font-extrabold inline-flex items-center gap-2 transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة إلى واجهة متجر معصم</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

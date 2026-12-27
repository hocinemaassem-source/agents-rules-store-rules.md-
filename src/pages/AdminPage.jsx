import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  ClipboardList,
  Eye,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Package,
  Settings,
  Truck
} from 'lucide-react';
import { auth, isFirebaseConfigured, missingFirebaseEnvVars } from '../lib/firebase';
import { isAdminApkMode } from '../lib/nativeBridge';
import BrandLogo from '../components/BrandLogo';
import AdminOrdersTab from './admin/AdminOrdersTab';
import AdminProductsTab from './admin/AdminProductsTab';
import AdminShippingTab from './admin/AdminShippingTab';
import AdminSettingsTab from './admin/AdminSettingsTab';
import { useStore } from '../context/StoreContext';

const TABS = [
  { id: 'orders', label: 'الطلبات', icon: ClipboardList },
  { id: 'products', label: 'المنتجات', icon: Package },
  { id: 'shipping', label: 'التوصيل', icon: Truck },
  { id: 'settings', label: 'الإعدادات', icon: Settings }
];

export default function AdminPage() {
  const { showToast } = useStore();
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(isFirebaseConfigured);
  const [activeTab, setActiveTab] = useState('orders');
  const [localCustomizerDemo, setLocalCustomizerDemo] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthLoading(false);
      return undefined;
    }
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');

    if (!isFirebaseConfigured || !auth) {
      setLoginError('يرجى إضافة متغيرات Firebase في إعدادات Vercel أو ملف .env.local أولاً.');
      return;
    }

    if (!email.trim() || !password) {
      setLoginError('يرجى إدخال البريد الإلكتروني وكلمة المرور.');
      return;
    }

    setIsSigningIn(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      showToast('مرحباً بك في لوحة تحكم متجر معصم', 'success');
    } catch (err) {
      const code = err?.code || '';
      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setLoginError('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
      } else if (code === 'auth/too-many-requests') {
        setLoginError('تم حظر المحاولات مؤقتاً بسبب كثرة المحاولات الخاطئة. حاول لاحقاً.');
      } else {
        setLoginError('تعذر تسجيل الدخول. تأكد من تفعيل Email/Password في Firebase Auth.');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleLogout = async () => {
    if (!isFirebaseConfigured && localCustomizerDemo) {
      setLocalCustomizerDemo(false);
      return;
    }
    if (!auth) return;
    try {
      await signOut(auth);
      showToast('تم تسجيل الخروج بنجاح', 'info');
    } catch {
      showToast('تعذر تسجيل الخروج.', 'error');
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center gap-3 text-sm text-[#57534E]">
        <Loader2 className="w-6 h-6 animate-spin text-[#B45309]" />
        <span>جاري التحقق من جلسة الإدارة...</span>
      </div>
    );
  }

  // Auth Gate (also gracefully renders when Firebase env vars are not yet configured)
  if (!user && !(localCustomizerDemo && !isFirebaseConfigured)) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] px-4 py-4 sm:py-8 safe-top safe-bottom flex items-center justify-center">
        <div className="w-full max-w-md space-y-3">
          {!isFirebaseConfigured && (
            <div
              role="status"
              data-testid="firebase-setup-banner"
              className="p-3.5 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] space-y-2 text-right"
            >
              <div className="flex items-start gap-2 text-[#92400E]">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#B45309]" />
                <div className="space-y-0.5">
                  <h2 className="text-xs sm:text-sm font-black">
                    وضع المعاينة المحلية نشط — Firebase غير مرتبط بعد
                  </h2>
                  <p className="text-[11px] leading-relaxed text-[#78350F]">
                    واجهة المتجر تعمل بشكل طبيعي بالبيانات المحلية. لتفعيل لوحة الإدارة الحقيقية
                    وقاعدة بيانات Firestore، أضف المتغيرات التالية في إعدادات{' '}
                    <strong>Vercel</strong> أو ملف <code dir="ltr">.env.local</code>:
                  </p>
                </div>
              </div>
              <div
                dir="ltr"
                className="p-2 rounded-xl bg-[#FFFFFF] border border-[#FDE68A] text-[10px] font-mono text-[#1C1917] space-y-0.5 overflow-x-auto"
              >
                {missingFirebaseEnvVars.map((envName) => (
                  <div key={envName}>{envName}</div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-[#FFFFFF] border border-[#E8E5DF] rounded-3xl p-5 sm:p-7 shadow-sm space-y-4">
            <div className="text-center space-y-1.5">
              <div className="flex justify-center">
                <BrandLogo size={50} />
              </div>
              <h1 className="text-lg sm:text-xl font-black text-[#1C1917]">لوحة تحكم متجر معصم</h1>
              <p className="text-[11px] sm:text-xs text-[#57534E]">
                MAASSEM STORE • تسجيل دخول الإدارة لإدارة الطلبات، المنتجات، والتوصيل
              </p>
            </div>

            {loginError && (
              <div
                role="alert"
                className="p-2.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2 text-xs font-bold text-red-700"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-3">
              <div>
                <label htmlFor="admin-email" className="block text-xs font-bold text-[#1C1917] mb-1">
                  البريد الإلكتروني
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#57534E] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-email"
                    type="email"
                    dir="ltr"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@maassem.dz"
                    className="w-full min-h-[44px] pr-9 pl-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm focus:bg-[#FFFFFF] focus:outline-none focus:border-[#B45309]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-bold text-[#1C1917] mb-1"
                >
                  كلمة المرور
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#57534E] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-password"
                    type="password"
                    dir="ltr"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full min-h-[44px] pr-9 pl-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm focus:bg-[#FFFFFF] focus:outline-none focus:border-[#B45309]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSigningIn || !isFirebaseConfigured}
                className="w-full min-h-[46px] rounded-xl bg-[#B45309] hover:bg-[#92400E] disabled:opacity-55 disabled:cursor-not-allowed text-[#FFFFFF] text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors"
              >
                {isSigningIn ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Lock className="w-4 h-4" />
                )}
                <span>تسجيل الدخول إلى الإدارة</span>
              </button>
            </form>

            {!isAdminApkMode() ? (
              <div className="pt-2 border-t border-[#E8E5DF] flex flex-wrap items-center justify-center gap-2">
                <Link
                  to="/"
                  className="min-h-[44px] px-4 rounded-xl text-xs font-bold text-[#57534E] hover:text-[#B45309] inline-flex items-center gap-1.5"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>العودة إلى واجهة المتجر</span>
                </Link>
                {!isFirebaseConfigured && (
                  <button
                    type="button"
                    data-testid="open-local-customizer-btn"
                    onClick={() => {
                      setActiveTab('settings');
                      setLocalCustomizerDemo(true);
                    }}
                    className="min-h-[44px] px-3.5 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-xs font-bold text-[#1C1917] inline-flex items-center gap-1.5"
                  >
                    <Settings className="w-4 h-4 text-[#B45309]" />
                    <span>تخصيص المظهر (محلي)</span>
                  </button>
                )}
              </div>
            ) : (
              !isFirebaseConfigured && (
                <div className="pt-2 border-t border-[#E8E5DF] flex flex-wrap items-center justify-center gap-2">
                  <Link
                    to="/preview"
                    data-testid="admin-preview-store-btn"
                    className="min-h-[44px] px-4 rounded-xl bg-[#1C1917] hover:bg-[#272017] text-[#FDE68A] text-xs font-extrabold inline-flex items-center gap-2 transition-colors"
                  >
                    <Eye className="w-4 h-4 text-[#F59E0B]" />
                    <span>معاينة المتجر</span>
                  </Link>
                  <button
                    type="button"
                    data-testid="open-local-customizer-btn"
                    onClick={() => {
                      setActiveTab('settings');
                      setLocalCustomizerDemo(true);
                    }}
                    className="min-h-[44px] px-3.5 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-xs font-bold text-[#1C1917] inline-flex items-center gap-1.5"
                  >
                    <Settings className="w-4 h-4 text-[#B45309]" />
                    <span>تخصيص المظهر</span>
                  </button>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Mobile-First Admin Shell
  return (
    <div className="min-h-screen bg-[#F8F7F4] pb-32 safe-bottom">
      <header className="sticky top-0 z-30 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E8E5DF] safe-top">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandLogo size={38} />
            <div className="min-w-0">
              <div className="text-sm font-black text-[#1C1917] truncate">إدارة متجر معصم</div>
              <div className="text-[11px] text-[#57534E] truncate" dir="ltr">
                {user?.email || 'Local Preview Mode'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/preview"
              data-testid="admin-preview-store-btn"
              className="min-h-[44px] px-3 sm:px-3.5 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-[#FFFFFF] text-xs font-extrabold inline-flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <Eye className="w-4 h-4 shrink-0" />
              <span>معاينة المتجر</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="تسجيل الخروج"
              className="min-h-[44px] px-3 rounded-xl bg-[#1C1917] hover:bg-[#272017] text-[#FFFFFF] text-xs font-bold inline-flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4 text-[#F59E0B]" />
              <span className="hidden sm:inline">خروج</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-3 sm:px-6 py-5">
        {activeTab === 'orders' && <AdminOrdersTab />}
        {activeTab === 'products' && <AdminProductsTab />}
        {activeTab === 'shipping' && <AdminShippingTab />}
        {activeTab === 'settings' && <AdminSettingsTab />}
      </main>

      {/* Sticky Mobile-First Bottom 4-Tab Navigation Bar */}
      <nav
        aria-label="التنقل في لوحة الإدارة"
        className="fixed bottom-0 inset-x-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-t border-[#E8E5DF] shadow-lg safe-bottom"
      >
        <div className="max-w-5xl mx-auto grid grid-cols-4 gap-1 px-2 py-1.5">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`min-h-[52px] rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] sm:text-xs font-extrabold transition-colors ${
                  active
                    ? 'bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]'
                    : 'text-[#57534E] hover:bg-[#F8F7F4] hover:text-[#1C1917]'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'text-[#B45309]' : 'text-[#57534E]'}`} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

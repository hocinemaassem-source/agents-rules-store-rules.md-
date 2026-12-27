import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Loader2,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  RefreshCw,
  Search,
  Trash2,
  TrendingUp
} from 'lucide-react';
import {
  ORDER_STATUSES,
  buildAdminCustomerWhatsAppUrl,
  deleteOrderAdmin,
  exportOrdersToCsv,
  formatDzd,
  getAllOrdersAdmin,
  updateOrderStatusAdmin
} from '../../services/storeService';
import { useStore } from '../../context/StoreContext';

const STATUS_BADGE_MAP = {
  'جديد': 'bg-amber-100 text-amber-900 border-amber-200',
  'مؤكد': 'bg-emerald-100 text-emerald-900 border-emerald-200',
  'قيد التوصيل': 'bg-blue-100 text-blue-900 border-blue-200',
  'مكتمل': 'bg-stone-900 text-amber-300 border-stone-800',
  'ملغى': 'bg-red-100 text-red-800 border-red-200'
};

function isSameLocalDay(isoDate) {
  const d = new Date(isoDate);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

export default function AdminOrdersTab() {
  const { showToast } = useStore();
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [statusFilter, setStatusFilter] = useState('الكل');
  const [searchTerm, setSearchTerm] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadOrders = async () => {
    setStatus('loading');
    try {
      const data = await getAllOrdersAdmin();
      setOrders(data);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const kpis = useMemo(() => {
    const todayCount = orders.filter((o) => isSameLocalDay(o.createdAt)).length;
    const pendingCount = orders.filter((o) => o.status === 'جديد').length;
    const confirmedCount = orders.filter(
      (o) => o.status === 'مؤكد' || o.status === 'قيد التوصيل' || o.status === 'مكتمل'
    ).length;
    const totalSales = orders
      .filter((o) => o.status !== 'ملغى')
      .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

    return { todayCount, pendingCount, confirmedCount, totalSales };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus = statusFilter === 'الكل' || order.status === statusFilter;
      const matchesQuery =
        !q ||
        order.customerName.toLowerCase().includes(q) ||
        order.phone.includes(q) ||
        order.orderId.toLowerCase().includes(q) ||
        order.wilayaName.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [orders, statusFilter, searchTerm]);

  const handleStatusChange = async (order, nextStatus) => {
    setUpdatingId(order.id);
    try {
      await updateOrderStatusAdmin(order.id, nextStatus);
      setOrders((prev) =>
        prev.map((item) => (item.id === order.id ? { ...item, status: nextStatus } : item))
      );
      showToast(`تم تحديث حالة الطلب ${order.orderId} إلى "${nextStatus}"`, 'success');
    } catch (err) {
      showToast(err.message || 'تعذر تحديث حالة الطلب.', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setUpdatingId(deleteTarget.id);
    try {
      await deleteOrderAdmin(deleteTarget.id);
      setOrders((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      showToast(`تم حذف الطلب ${deleteTarget.orderId}`, 'info');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || 'تعذر حذف الطلب.', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleExportFiltered = async () => {
    if (filteredOrders.length === 0) {
      showToast('لا توجد طلبات لتصديرها حالياً.', 'info');
      return;
    }
    try {
      await exportOrdersToCsv(filteredOrders, 'maassem-orders-filtered');
      showToast(`تم تصدير ${filteredOrders.length} طلب بصيغة CSV (UTF-8 BOM)`, 'success');
    } catch (err) {
      showToast(err?.message || 'تعذر تصدير ملف CSV.', 'error');
    }
  };

  const handleExportTodayConfirmed = async () => {
    const list = orders.filter((o) => isSameLocalDay(o.createdAt) && o.status === 'مؤكد');
    if (list.length === 0) {
      showToast('لا توجد طلبات مؤكدة لليوم لتصديرها.', 'info');
      return;
    }
    try {
      await exportOrdersToCsv(list, 'maassem-confirmed-today');
      showToast(`تم تصدير ${list.length} طلب مؤكد لليوم (جاهز لـ Yalidine / ZR Express)`, 'success');
    } catch (err) {
      showToast(err?.message || 'تعذر تصدير ملف CSV.', 'error');
    }
  };

  return (
    <div className="space-y-4">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        <div className="p-3.5 rounded-2xl bg-[#FFFFFF] border border-[#E8E5DF]">
          <div className="flex items-center justify-between text-xs text-[#57534E] font-bold">
            <span>طلبات اليوم</span>
            <Calendar className="w-4 h-4 text-[#B45309]" />
          </div>
          <div className="mt-1.5 text-xl font-black text-[#1C1917]">{kpis.todayCount}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#FFFFFF] border border-[#E8E5DF]">
          <div className="flex items-center justify-between text-xs text-[#57534E] font-bold">
            <span>قيد الانتظار</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-1.5 text-xl font-black text-[#B45309]">{kpis.pendingCount}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#FFFFFF] border border-[#E8E5DF]">
          <div className="flex items-center justify-between text-xs text-[#57534E] font-bold">
            <span>المؤكدة</span>
            <CheckCircle2 className="w-4 h-4 text-[#059669]" />
          </div>
          <div className="mt-1.5 text-xl font-black text-[#059669]">{kpis.confirmedCount}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#FFFFFF] border border-[#E8E5DF]">
          <div className="flex items-center justify-between text-xs text-[#57534E] font-bold">
            <span>إجمالي المبيعات</span>
            <TrendingUp className="w-4 h-4 text-[#B45309]" />
          </div>
          <div className="mt-1.5 text-base sm:text-lg font-black text-[#1C1917] truncate">
            {formatDzd(kpis.totalSales)}
          </div>
        </div>
      </div>

      {/* Export + Search Controls */}
      <div className="bg-[#FFFFFF] border border-[#E8E5DF] rounded-2xl p-3.5 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[#57534E] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث بالاسم، الهاتف، أو رقم الطلب MS-..."
              className="w-full min-h-[44px] pr-9 pl-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-sm focus:bg-[#FFFFFF] focus:outline-none focus:border-[#B45309]"
            />
          </div>
          <button
            type="button"
            onClick={loadOrders}
            aria-label="تحديث الطلبات"
            className="min-h-[44px] min-w-[44px] rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] hover:bg-[#EAE6DF] inline-flex items-center justify-center text-[#1C1917]"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {['الكل', ...ORDER_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold shrink-0 border transition-colors ${
                statusFilter === st
                  ? 'bg-[#1C1917] text-[#FFFFFF] border-[#1C1917]'
                  : 'bg-[#F8F7F4] text-[#57534E] border-[#E8E5DF] hover:text-[#1C1917]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={handleExportFiltered}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-[#FFFFFF] text-xs font-extrabold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>تصدير CSV للطلبات المعروضة ({filteredOrders.length})</span>
          </button>
          <button
            type="button"
            onClick={handleExportTodayConfirmed}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#B45309] bg-[#FFFBEB] hover:bg-[#FDE68A]/40 text-[#92400E] text-xs font-extrabold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>تصدير CSV لمؤكدات اليوم (Yalidine / ZR)</span>
          </button>
        </div>
      </div>

      {/* States */}
      {status === 'loading' && (
        <div className="py-12 flex items-center justify-center gap-2.5 text-sm text-[#57534E]">
          <Loader2 className="w-5 h-5 animate-spin text-[#B45309]" />
          <span>جاري تحميل الطلبات من Firestore...</span>
        </div>
      )}

      {status === 'error' && (
        <div className="p-6 rounded-2xl bg-[#FFFFFF] border border-red-200 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-red-600 mx-auto" />
          <p className="text-sm font-bold text-[#1C1917]">تعذر تحميل الطلبات.</p>
          <button
            type="button"
            onClick={loadOrders}
            className="min-h-[44px] px-4 rounded-xl bg-[#B45309] text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-4 h-4" />
            <span>إعادة المحاولة</span>
          </button>
        </div>
      )}

      {status === 'ready' && filteredOrders.length === 0 && (
        <div className="p-8 rounded-2xl bg-[#FFFFFF] border border-[#E8E5DF] text-center space-y-2">
          <Package className="w-9 h-9 text-[#57534E] mx-auto opacity-60" />
          <p className="text-sm font-extrabold text-[#1C1917]">لا توجد طلبات مطابقة</p>
          <p className="text-xs text-[#57534E]">
            ستظهر طلبات الزبائن الجديدة هنا فور إرسالها من واجهة متجر معصم.
          </p>
        </div>
      )}

      {status === 'ready' && filteredOrders.length > 0 && (
        <div className="space-y-3">
          {filteredOrders.map((order) => (
            <article
              key={order.id}
              className="bg-[#FFFFFF] border border-[#E8E5DF] rounded-2xl p-4 space-y-3 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    dir="ltr"
                    className="px-2.5 py-1 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-xs font-black text-[#B45309]"
                  >
                    {order.orderId}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-extrabold ${
                      STATUS_BADGE_MAP[order.status] || 'bg-stone-100 text-stone-800 border-stone-200'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
                <span className="text-[11px] text-[#57534E] font-semibold">
                  {new Date(order.createdAt).toLocaleString('ar-DZ')}
                </span>
              </div>

              <div className="space-y-1 text-xs sm:text-sm">
                <div className="font-black text-[#1C1917] flex items-center justify-between gap-2">
                  <span>{order.customerName}</span>
                  <span dir="ltr" className="text-[#B45309] font-extrabold">
                    {order.phone}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[#57534E] text-xs">
                  <MapPin className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                  <span>
                    {order.wilayaCode} - {order.wilayaName} ({order.commune}) •{' '}
                    <strong>{order.deliveryType === 'desk' ? 'مكتب التوصيل' : 'توصيل للمنزل'}</strong>
                  </span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-[#F8F7F4] border border-[#E8E5DF] space-y-1 text-xs">
                {(order.items || []).map((it, idx) => (
                  <div key={`${it.id}-${idx}`} className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#1C1917] truncate">
                      {it.shortName || it.name}
                      {it.color || it.size ? ` (${[it.color, it.size].filter(Boolean).join('/')})` : ''}{' '}
                      × {it.quantity}
                    </span>
                    <span className="font-bold text-[#57534E] shrink-0">
                      {formatDzd(it.price * it.quantity)}
                    </span>
                  </div>
                ))}
                <div className="pt-1.5 mt-1.5 border-t border-[#E8E5DF] flex items-center justify-between font-black text-sm">
                  <span className="text-[#1C1917]">الإجمالي (مع التوصيل)</span>
                  <span className="text-[#B45309]">{formatDzd(order.total)}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-1">
                <select
                  aria-label={`تغيير حالة الطلب ${order.orderId}`}
                  value={order.status}
                  disabled={updatingId === order.id}
                  onChange={(e) => handleStatusChange(order, e.target.value)}
                  className="sm:col-span-5 min-h-[44px] px-3 rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-xs font-extrabold text-[#1C1917] focus:outline-none focus:border-[#B45309]"
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      الحالة: {st}
                    </option>
                  ))}
                </select>

                <div className="sm:col-span-7 grid grid-cols-3 gap-2">
                  <a
                    href={buildAdminCustomerWhatsAppUrl(order)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-[#FFFFFF] text-xs font-extrabold inline-flex items-center justify-center gap-1 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>واتساب</span>
                  </a>

                  <a
                    href={`tel:${order.phone}`}
                    className="min-h-[44px] px-2 rounded-xl bg-[#1C1917] hover:bg-[#272017] text-[#FFFFFF] text-xs font-extrabold inline-flex items-center justify-center gap-1 transition-colors"
                  >
                    <Phone className="w-4 h-4 shrink-0 text-[#F59E0B]" />
                    <span>اتصال</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(order)}
                    aria-label="حذف الطلب"
                    className="min-h-[44px] px-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-extrabold inline-flex items-center justify-center gap-1 transition-colors"
                  >
                    <Trash2 className="w-4 h-4 shrink-0" />
                    <span>حذف</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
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
            <h3 className="text-base font-black text-[#1C1917]">تأكيد حذف الطلب</h3>
            <p className="text-xs sm:text-sm text-[#57534E]">
              هل أنت متأكد من حذف الطلب <strong dir="ltr">{deleteTarget.orderId}</strong> للزبون{' '}
              <strong>{deleteTarget.customerName}</strong>؟ لا يمكن التراجع عن هذا الإجراء.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="min-h-[44px] rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-xs font-bold text-[#1C1917]"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={updatingId === deleteTarget.id}
                className="min-h-[44px] rounded-xl bg-red-600 hover:bg-red-700 text-[#FFFFFF] text-xs font-extrabold"
              >
                نعم، احذف الطلب
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

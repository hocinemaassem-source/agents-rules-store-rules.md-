import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 sm:bottom-5 left-4 right-4 sm:right-auto sm:left-5 z-50 flex flex-col gap-2 max-w-sm pointer-events-none"
    >
      {toasts.map((toast) => {
        const styles =
          toast.type === 'error'
            ? 'bg-[#1C1917] border-red-500/50 text-white'
            : toast.type === 'info'
              ? 'bg-[#1C1917] border-[#F59E0B]/40 text-white'
              : 'bg-[#1C1917] border-[#059669]/60 text-white';

        const Icon =
          toast.type === 'error'
            ? AlertCircle
            : toast.type === 'info'
              ? Info
              : CheckCircle2;

        const iconColor =
          toast.type === 'error'
            ? 'text-red-400'
            : toast.type === 'info'
              ? 'text-[#F59E0B]'
              : 'text-[#34D399]';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-2.5 px-3.5 py-3 rounded-xl border shadow-lg text-xs sm:text-sm font-semibold ${styles}`}
          >
            <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} />
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="إغلاق الإشعار"
              className="p-1 text-white/70 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

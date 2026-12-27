import React from 'react';
import { Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function AnnouncementBar() {
  const { storeSettings } = useStore();
  const text =
    storeSettings?.announcementText ||
    'توصيل سريع إلى 69 ولاية • الدفع عند الاستلام • معاينة قبل الدفع';

  return (
    <div className="bg-[#1C1917] text-[#FFFFFF] text-xs sm:text-sm py-2.5 px-3 border-b border-white/10">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-center font-medium leading-relaxed">
        <Truck className="w-4 h-4 text-[#F59E0B] shrink-0 hidden sm:block" />
        <span>{text}</span>
      </div>
    </div>
  );
}

import React from 'react';
import {
  CalendarDays,
  ChefHat,
  ClipboardList,
  Compass,
  LayoutGrid,
  Lock,
  Package,
  ReceiptText,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function BottomNav() {
  const {
    activeRole,
    studentTab,
    setStudentTab,
    cateringTab,
    setCateringTab,
    studentPortionCredits,
    cateringDashboardStats,
  } = useApp();

  const totalCredits = studentPortionCredits.reduce((sum, item) => sum + item.count, 0);

  const studentItems = [
    { id: 'explore', label: 'Eksplor', icon: Compass },
    { id: 'schedule', label: 'Jadwal', icon: CalendarDays },
    {
      id: 'subs',
      label: 'Langganan',
      icon: ReceiptText,
      badge: totalCredits > 0 ? `+${totalCredits}` : null,
    },
    { id: 'profile', label: 'Profil', icon: User },
  ];

  const cateringItems = [
    { id: 'home', label: 'Beranda', icon: LayoutGrid },
    {
      id: 'orders',
      label: 'Pesanan',
      icon: ClipboardList,
      badge:
        cateringDashboardStats.pendingSkipCount > 0
          ? String(cateringDashboardStats.pendingSkipCount)
          : null,
    },
    { id: 'packages', label: 'Paket', icon: Package },
    {
      id: 'production',
      label: 'Produksi',
      icon: ChefHat,
      locked: !cateringDashboardStats.isPro,
    },
  ];

  const isStudent = activeRole === 'student';
  const items = isStudent ? studentItems : cateringItems;
  const currentTab = isStudent ? studentTab : cateringTab;
  const onSelect = isStudent ? setStudentTab : setCateringTab;

  return (
    <nav
      aria-label={isStudent ? 'Navigasi Utama Pelanggan' : 'Navigasi Utama Mitra Katering'}
      className="shrink-0 bg-white border-t border-slate-200/90 shadow-[0_-4px_16px_rgba(15,23,42,0.05)] px-1 pb-[env(safe-area-inset-bottom)] z-30"
    >
      <div className="grid grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          const activeColor = isStudent ? 'text-brand-orange' : 'text-console-navy';
          const activePillBg = isStudent ? 'bg-orange-50' : 'bg-slate-100';

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative min-h-[60px] py-1.5 px-1 flex flex-col items-center justify-center gap-1 transition-colors duration-150 cursor-pointer ${
                isActive ? activeColor : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span
                className={`relative inline-flex items-center justify-center w-11 h-7 rounded-full transition-colors duration-150 ${
                  isActive ? activePillBg : 'bg-transparent'
                }`}
              >
                <Icon
                  className="w-5 h-5"
                  strokeWidth={isActive ? 2.3 : 1.9}
                  aria-hidden="true"
                />
                {item.badge && (
                  <span
                    className={`absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full text-white text-[10px] font-bold inline-flex items-center justify-center tabular-nums shadow-xs ${
                      isStudent ? 'bg-emerald-600' : 'bg-brand-orange'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
                {item.locked && (
                  <span
                    title="Fitur Paket Pro"
                    className="absolute -top-0.5 right-0 w-4 h-4 rounded-full bg-slate-200 text-slate-700 inline-flex items-center justify-center"
                  >
                    <Lock className="w-2.5 h-2.5" aria-hidden="true" />
                  </span>
                )}
              </span>

              <span className={`text-[11px] leading-none ${isActive ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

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
      aria-label={isStudent ? 'Navigasi Utama Mahasiswa' : 'Navigasi Utama Mitra Katering'}
      className="shrink-0 bg-white border-t border-slate-200 px-1 pb-[env(safe-area-inset-bottom)] z-20"
    >
      <div className="grid grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          const activeColor = isStudent ? 'text-brand-amber-strong' : 'text-console-navy';
          const indicatorBg = isStudent ? 'bg-brand-amber-strong' : 'bg-console-navy';

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative min-h-[56px] py-1.5 px-1 flex flex-col items-center justify-center gap-1 transition-colors duration-150 cursor-pointer ${
                isActive ? activeColor : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className={`absolute top-0 inset-x-5 h-0.5 rounded-b ${indicatorBg}`}
                />
              )}

              <span className="relative inline-flex items-center justify-center">
                <Icon
                  className="w-5 h-5"
                  strokeWidth={isActive ? 2.25 : 1.9}
                  aria-hidden="true"
                />
                {item.badge && (
                  <span className="absolute -top-1.5 -right-3.5 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-600 text-white text-[10px] font-semibold inline-flex items-center justify-center tabular-nums">
                    {item.badge}
                  </span>
                )}
                {item.locked && (
                  <span
                    title="Fitur Paket Pro"
                    className="absolute -top-1 -right-2.5 w-4 h-4 rounded-full bg-slate-200 text-slate-700 inline-flex items-center justify-center"
                  >
                    <Lock className="w-2.5 h-2.5" aria-hidden="true" />
                  </span>
                )}
              </span>

              <span className={`text-[11px] leading-none ${isActive ? 'font-semibold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

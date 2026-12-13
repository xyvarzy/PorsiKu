import React, { useState } from 'react';
import { RotateCcw, Store, User } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function MobileFrame({ children, bottomNav }) {
  const { activeRole, setActiveRole, resetDemo, cateringDashboardStats } = useApp();
  const [confirmReset, setConfirmReset] = useState(false);

  const handleResetClick = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      window.setTimeout(() => setConfirmReset(false), 3000);
      return;
    }
    resetDemo();
    setConfirmReset(false);
  };

  return (
    <div className="min-h-dvh w-full bg-[#E8ECF1] sm:py-5 flex flex-col items-center justify-center">
      <div className="w-full max-w-[390px] h-dvh sm:h-[844px] sm:max-h-[94dvh] bg-canvas sm:border sm:border-slate-300/80 sm:rounded-[28px] sm:shadow-[0_24px_48px_-16px_rgba(15,23,42,0.2)] flex flex-col overflow-hidden relative">
        {/* Demo Control Bar tipis dan rapi di bagian paling atas */}
        <div
          role="region"
          aria-label="Kontrol Simulasi Prototipe"
          className="shrink-0 bg-slate-950 text-slate-100 px-2.5 py-1.5 flex items-center justify-between gap-1.5 border-b border-slate-800 z-30"
        >
          <div className="inline-flex items-center rounded-lg bg-slate-800/90 p-0.5">
            <button
              type="button"
              onClick={() => setActiveRole('student')}
              className={`whitespace-nowrap px-2 py-1 rounded-md text-[11px] font-semibold transition-colors duration-150 cursor-pointer inline-flex items-center gap-1 ${
                activeRole === 'student'
                  ? 'bg-brand-orange text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <User className="w-3 h-3 shrink-0" aria-hidden="true" />
              Mode Pelanggan
            </button>
            <button
              type="button"
              onClick={() => setActiveRole('catering')}
              className={`whitespace-nowrap px-2 py-1 rounded-md text-[11px] font-semibold transition-colors duration-150 cursor-pointer inline-flex items-center gap-1 ${
                activeRole === 'catering'
                  ? 'bg-console-navy text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Store className="w-3 h-3 shrink-0" aria-hidden="true" />
              Mode Katering
              {cateringDashboardStats.pendingSkipCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[15px] h-[15px] px-1 rounded-full bg-amber-400 text-slate-950 text-[10px] font-bold tabular-nums">
                  {cateringDashboardStats.pendingSkipCount}
                </span>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={handleResetClick}
            className={`whitespace-nowrap px-2 py-1 rounded-md text-[11px] font-medium transition-colors duration-150 cursor-pointer inline-flex items-center gap-1 ${
              confirmReset
                ? 'bg-rose-600 text-white font-semibold'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
            title="Kembalikan data ke kondisi awal demo"
          >
            <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
            {confirmReset ? 'Yakin?' : 'Reset Demo'}
          </button>
        </div>

        {/* Area Konten Utama Layar */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden mobile-scroll bg-canvas flex flex-col">
          {children}
        </main>

        {/* Bottom Navigation Bar */}
        {bottomNav}
      </div>
    </div>
  );
}

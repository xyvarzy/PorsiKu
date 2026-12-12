import React from 'react';
import {
  AlertTriangle,
  ChefHat,
  ChevronRight,
  Clock,
  Crown,
  Package,
  Settings,
  SkipForward,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PRO_PLAN_PRICE, formatRupiah } from '../../data/mockData';

export default function HomePage({
  onOpenSettings,
  onOpenProQris,
  onOpenOrdersSubTab,
}) {
  const {
    managedCatering,
    cateringDashboardStats,
    setCateringTab,
  } = useApp();

  const {
    isPro,
    cutoffHours,
    activeCustomerCount,
    maxFreeCustomers,
    isQuotaFull,
    pendingSkipCount,
    todayTotalCookPortions,
    todayDeliveredPortions,
  } = cateringDashboardStats;

  const quotaPercentage = Math.min(
    100,
    Math.round((activeCustomerCount / maxFreeCustomers) * 100)
  );

  return (
    <div className="flex-1 flex flex-col bg-canvas pb-6">
      {/* Header Navy Gelap Kontras Tegas (GoBiz / GrabMerchant style) */}
      <header className="px-4 pt-4 pb-8 bg-console-navy text-white">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold text-white leading-tight">{managedCatering.name}</h1>
              {isPro ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-bold">
                  <Crown className="w-3 h-3" aria-hidden="true" />
                  Paket Pro
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-sky-100 text-[11px] font-bold">
                  Paket Free
                </span>
              )}
            </div>
            <p className="text-xs text-sky-100 mt-1 tabular-nums">
              {managedCatering.area} · Senin, 7 Des 2026 (08:00 WIB)
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer shrink-0"
          >
            <Settings className="w-3.5 h-3.5" aria-hidden="true" />
            Pengaturan
          </button>
        </div>
      </header>

      <div className="px-3.5 -mt-4 space-y-3.5 relative z-10">
        {/* 1. Kartu KPI Utama: Total Porsi Hari Ini + Split KPI */}
        <section aria-label="Ringkasan KPI Operasional" className="space-y-2.5">
          <button
            type="button"
            onClick={() => setCateringTab('production')}
            className="w-full bg-white rounded-2xl p-4 shadow-[0_4px_14px_-4px_rgba(15,23,42,0.12)] border border-slate-200/80 hover:border-console-navy/40 text-left flex items-center justify-between gap-3 transition-colors duration-150 cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="w-12 h-12 rounded-2xl bg-console-navy text-white inline-flex items-center justify-center shrink-0">
                <ChefHat className="w-6 h-6" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <span className="block text-xs font-semibold text-slate-600">
                  Total Porsi Masak Hari Ini
                </span>
                <p className="text-2xl font-bold text-slate-900 tabular-nums font-display leading-tight mt-0.5">
                  {todayTotalCookPortions} Porsi
                </p>
                <span className="block text-[11px] font-medium text-emerald-700 tabular-nums mt-0.5">
                  {todayDeliveredPortions} porsi sudah terkirim · Pagi, Siang &amp; Malam
                </span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onOpenOrdersSubTab('customers')}
              className="bg-white rounded-2xl p-3.5 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border border-slate-200/70 hover:border-console-navy/40 text-left space-y-2 transition-colors duration-150 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="w-8 h-8 rounded-xl bg-slate-100 text-console-navy inline-flex items-center justify-center">
                  <Users className="w-4 h-4" aria-hidden="true" />
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 tabular-nums font-display leading-none">
                  {activeCustomerCount}
                </p>
                <p className="text-xs font-semibold text-slate-600 mt-1">Pelanggan Aktif</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onOpenOrdersSubTab('skip')}
              className={`rounded-2xl p-3.5 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border text-left space-y-2 transition-colors duration-150 cursor-pointer ${
                pendingSkipCount > 0
                  ? 'bg-amber-50 border-amber-300 hover:bg-amber-100/70'
                  : 'bg-white border-slate-200/70 hover:border-console-navy/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`w-8 h-8 rounded-xl inline-flex items-center justify-center ${
                    pendingSkipCount > 0
                      ? 'bg-amber-200/80 text-amber-950'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <SkipForward className="w-4 h-4" aria-hidden="true" />
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
              </div>
              <div>
                <p
                  className={`text-2xl font-bold tabular-nums font-display leading-none ${
                    pendingSkipCount > 0 ? 'text-amber-950' : 'text-slate-900'
                  }`}
                >
                  {pendingSkipCount}
                </p>
                <p className="text-xs font-semibold text-slate-800 mt-1">Skip Menunggu</p>
              </div>
            </button>
          </div>
        </section>

        {/* 2. Kartu Kuota Pelanggan Paket Free (Progress Bar Tebal) / Status Pro (BR-06) */}
        <section className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border border-slate-200/70 space-y-3.5">
          {!isPro ? (
            <>
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900">Kuota Pelanggan Paket Free</h2>
                <span
                  className={`text-sm font-bold tabular-nums ${
                    isQuotaFull ? 'text-rose-700' : 'text-console-navy'
                  }`}
                >
                  {activeCustomerCount}/{maxFreeCustomers} Aktif
                </span>
              </div>

              {/* Progress Bar Tebal */}
              <div
                role="progressbar"
                aria-label="Kuota pelanggan aktif Paket Free"
                aria-valuenow={activeCustomerCount}
                aria-valuemin={0}
                aria-valuemax={maxFreeCustomers}
                className="w-full h-3.5 rounded-full bg-slate-200 overflow-hidden p-0.5"
              >
                <div
                  style={{ width: `${quotaPercentage}%` }}
                  className={`h-full rounded-full transition-all duration-200 ${
                    isQuotaFull ? 'bg-rose-600' : 'bg-console-navy'
                  }`}
                />
              </div>

              {isQuotaFull ? (
                <div
                  role="alert"
                  className="rounded-xl bg-rose-50 border border-rose-200 p-3 flex items-start gap-2.5"
                >
                  <AlertTriangle
                    className="w-4 h-4 text-rose-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-rose-950">
                      Kuota Paket Free Penuh ({activeCustomerCount}/{maxFreeCustomers})
                    </p>
                    <p className="text-xs text-rose-900 leading-relaxed">
                      Pendaftaran mahasiswa baru terkunci otomatis &amp; tab Produksi belum terbuka.
                      Upgrade ke Pro untuk kapasitas tanpa batas.
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-600 leading-relaxed">
                  Tersisa{' '}
                  <strong className="text-slate-900 tabular-nums">
                    {maxFreeCustomers - activeCustomerCount} slot pelanggan
                  </strong>{' '}
                  pada Paket Free. Upgrade Pro untuk membuka kalkulasi Produksi &amp; Daftar Antar.
                </p>
              )}

              <button
                type="button"
                onClick={onOpenProQris}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-brand-orange hover:bg-brand-orange-dark text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer tabular-nums shadow-xs"
              >
                <Crown className="w-4 h-4" aria-hidden="true" />
                Upgrade ke Pro — {formatRupiah(PRO_PLAN_PRICE)}/bln
              </button>
            </>
          ) : (
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
                  <Crown className="w-3 h-3 text-amber-600" aria-hidden="true" />
                  Paket Pro Aktif
                </div>
                <p className="text-sm font-bold text-slate-900 pt-0.5 tabular-nums">
                  {activeCustomerCount} Pelanggan Aktif · Kuota Tanpa Batas
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Rekap Porsi Masak otomatis &amp; Daftar Antar kurir telah terbuka penuh.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* 3. Kartu Kontrol Operasional Cepat */}
        <section className="bg-white rounded-2xl shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border border-slate-200/70 divide-y divide-slate-100 overflow-hidden">
          <button
            type="button"
            onClick={onOpenSettings}
            className="w-full px-4 py-3.5 hover:bg-slate-50 text-left flex items-center justify-between gap-3 transition-colors duration-150 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-slate-100 text-console-navy inline-flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Batas Cut-Off Skip &amp; Switch Plan
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                  Aktif: Maks. H-{cutoffHours} Jam · Mode {isPro ? 'Pro' : 'Free'}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setCateringTab('packages')}
            className="w-full px-4 py-3.5 hover:bg-slate-50 text-left flex items-center justify-between gap-3 transition-colors duration-150 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-slate-100 text-console-navy inline-flex items-center justify-center shrink-0">
                <Package className="w-4 h-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Kelola Slot &amp; Harga Varian Paket
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {managedCatering.slots.filter((s) => s.active).length} slot aktif ·{' '}
                  {managedCatering.variants.filter((v) => v.active !== false).length} varian menu
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
          </button>
        </section>
      </div>
    </div>
  );
}

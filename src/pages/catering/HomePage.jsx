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
    <div className="flex-1 flex flex-col bg-white">
      {/* Header Utama Mitra */}
      <header className="px-4 pt-4 pb-4 bg-console-navy text-white space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold text-white">{managedCatering.name}</h1>
              {isPro ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-bold">
                  <Crown className="w-3 h-3" aria-hidden="true" />
                  Paket Pro
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-sky-100 text-[11px] font-semibold">
                  Paket Free
                </span>
              )}
            </div>
            <p className="text-xs text-sky-100 mt-1 tabular-nums">
              Wilayah {managedCatering.area} · Senin, 7 Des 2026 (08:00 WIB)
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            className="min-h-[38px] px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer shrink-0"
          >
            <Settings className="w-3.5 h-3.5" aria-hidden="true" />
            Pengaturan
          </button>
        </div>
      </header>

      <div className="flex-1 divide-y divide-slate-200">
        {/* 1. Status Kuota Pelanggan & Freemium/Pro (BR-06) */}
        <section className="px-4 py-5 space-y-3.5">
          {!isPro ? (
            <>
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900">Kuota Pelanggan Paket Free</h2>
                <span
                  className={`text-sm font-bold tabular-nums ${
                    isQuotaFull ? 'text-rose-700' : 'text-slate-900'
                  }`}
                >
                  {activeCustomerCount}/{maxFreeCustomers} Aktif
                </span>
              </div>

              <div
                role="progressbar"
                aria-label="Kuota pelanggan aktif Paket Free"
                aria-valuenow={activeCustomerCount}
                aria-valuemin={0}
                aria-valuemax={maxFreeCustomers}
                className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden"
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
                  className="rounded-lg bg-rose-50 border border-rose-200 p-3.5 flex items-start gap-2.5"
                >
                  <AlertTriangle
                    className="w-4 h-4 text-rose-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-rose-950">
                      Batas Kuota Paket Free Penuh ({activeCustomerCount}/{maxFreeCustomers})
                    </p>
                    <p className="text-xs text-rose-900 leading-relaxed">
                      Dapur Anda tidak dapat menerima pendaftar baru di Eksplor Mahasiswa dan tab
                      Produksi masih terkunci. Upgrade ke Pro untuk membuka batas kuota.
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-600 leading-relaxed">
                  Tersisa{' '}
                  <strong className="text-slate-900 tabular-nums">
                    {maxFreeCustomers - activeCustomerCount} slot pelanggan
                  </strong>{' '}
                  pada Paket Free. Tab kalkulasi Produksi &amp; Daftar Antar terbuka pada Paket Pro.
                </p>
              )}

              <button
                type="button"
                onClick={onOpenProQris}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-md bg-brand-amber-strong hover:bg-amber-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer tabular-nums"
              >
                <Crown className="w-4 h-4" aria-hidden="true" />
                Upgrade ke Pro — {formatRupiah(PRO_PLAN_PRICE)}/bln
              </button>
            </>
          ) : (
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3.5 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-bold text-emerald-950">
                  Akun Mitra Paket Pro Aktif · Kuota Tanpa Batas
                </p>
                <p className="text-xs text-emerald-900 leading-relaxed tabular-nums">
                  Saat ini melayani <strong>{activeCustomerCount} pelanggan aktif</strong>. Fitur
                  Rekap Porsi &amp; Daftar Antar siap digunakan penuh.
                </p>
              </div>
              <Crown className="w-5 h-5 text-amber-700 shrink-0" aria-hidden="true" />
            </div>
          )}
        </section>

        {/* 2. Ringkasan Angka Operasional Hari Ini */}
        <section className="px-4 py-5 space-y-3">
          <h2 className="text-base font-bold text-slate-900">Ringkasan Hari Ini</h2>

          {/* Baris utama: Total Porsi Hari Ini */}
          <button
            type="button"
            onClick={() => setCateringTab('production')}
            className="w-full p-4 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100/80 text-left flex items-center justify-between gap-3 transition-colors duration-150 cursor-pointer"
          >
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <ChefHat className="w-4 h-4 text-console-navy" aria-hidden="true" />
                Total Porsi Hari Ini (Pagi + Siang + Malam)
              </span>
              <p className="text-2xl font-bold text-slate-900 tabular-nums font-display">
                {todayTotalCookPortions} Porsi
              </p>
              <p className="text-xs text-slate-600 tabular-nums">
                {todayDeliveredPortions} porsi sudah ditandai terkirim
              </p>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
          </button>

          {/* Dua metrik sekunder: Pelanggan Aktif & Permintaan Skip Menunggu */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onOpenOrdersSubTab('customers')}
              className="p-3.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-left space-y-1.5 transition-colors duration-150 cursor-pointer"
            >
              <div className="flex items-center justify-between text-slate-600">
                <Users className="w-4 h-4 text-console-navy" aria-hidden="true" />
                <ChevronRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
              </div>
              <p className="text-xl font-bold text-slate-900 tabular-nums font-display">
                {activeCustomerCount}
              </p>
              <p className="text-xs font-medium text-slate-700">Pelanggan Aktif</p>
            </button>

            <button
              type="button"
              onClick={() => onOpenOrdersSubTab('skip')}
              className={`p-3.5 rounded-lg border text-left space-y-1.5 transition-colors duration-150 cursor-pointer ${
                pendingSkipCount > 0
                  ? 'border-amber-300 bg-amber-50/70 hover:bg-amber-50'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <SkipForward
                  className={`w-4 h-4 ${
                    pendingSkipCount > 0 ? 'text-amber-800' : 'text-slate-600'
                  }`}
                  aria-hidden="true"
                />
                <ChevronRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
              </div>
              <p
                className={`text-xl font-bold tabular-nums font-display ${
                  pendingSkipCount > 0 ? 'text-amber-950' : 'text-slate-900'
                }`}
              >
                {pendingSkipCount}
              </p>
              <p className="text-xs font-medium text-slate-800">Skip Menunggu</p>
            </button>
          </div>
        </section>

        {/* 3. Akses Cepat Konfigurasi Dapur */}
        <section className="px-4 py-5 space-y-3">
          <h2 className="text-base font-bold text-slate-900">Kontrol Operasional</h2>

          <div className="border border-slate-200 rounded-lg divide-y divide-slate-200 overflow-hidden">
            <button
              type="button"
              onClick={onOpenSettings}
              className="w-full px-3.5 py-3 bg-white hover:bg-slate-50 text-left flex items-center justify-between gap-3 transition-colors duration-150 cursor-pointer"
            >
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-console-navy shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    Batas Cut-Off Skip &amp; Paket Akun
                  </p>
                  <p className="text-[11px] text-slate-600 mt-0.5 tabular-nums">
                    Aktif: Maks. H-{cutoffHours} Jam · Mode {isPro ? 'Pro' : 'Free'}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setCateringTab('packages')}
              className="w-full px-3.5 py-3 bg-white hover:bg-slate-50 text-left flex items-center justify-between gap-3 transition-colors duration-150 cursor-pointer"
            >
              <div className="flex items-start gap-3">
                <Package className="w-4 h-4 text-console-navy shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    Kelola Harga Slot &amp; Varian Menu
                  </p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    {managedCatering.slots.filter((s) => s.active).length} slot aktif ·{' '}
                    {managedCatering.variants.filter((v) => v.active !== false).length} varian aktif
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

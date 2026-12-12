import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChefHat,
  Clock,
  Crown,
  Lock,
  MapPin,
  Settings,
  Truck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  MANAGED_CATERING_ID,
  PRO_PLAN_PRICE,
  SIMULATED_TODAY,
  formatDateIndo,
  formatRupiah,
} from '../../data/mockData';

export default function ProductionPage({ onOpenProQris, onOpenSettings }) {
  const {
    managedCatering,
    cateringDashboardStats,
    getProductionSummary,
    markDeliveryDelivered,
  } = useApp();

  const [selectedDate, setSelectedDate] = useState(SIMULATED_TODAY);
  const [selectedSlotId, setSelectedSlotId] = useState('siang');
  const [subTab, setSubTab] = useState('rekap'); // 'rekap' | 'delivery'

  const { isPro, dateOptions } = cateringDashboardStats;

  const slotTotalsOnDate = useMemo(() => {
    const totals = {};
    managedCatering.slots.forEach((slot) => {
      totals[slot.id] = getProductionSummary(
        selectedDate,
        slot.id,
        MANAGED_CATERING_ID
      ).totalCookCount;
    });
    return totals;
  }, [getProductionSummary, managedCatering.slots, selectedDate]);

  const summary = useMemo(
    () => getProductionSummary(selectedDate, selectedSlotId, MANAGED_CATERING_ID),
    [getProductionSummary, selectedDate, selectedSlotId]
  );

  const selectedSlotMeta =
    managedCatering.slots.find((s) => s.id === selectedSlotId) || managedCatering.slots[0];

  // =========================================================
  // STATE TERKUNCI: MODE PAKET FREE (BR-06)
  // =========================================================
  if (!isPro) {
    return (
      <div className="flex-1 flex flex-col bg-canvas pb-6">
        <header className="px-4 pt-4 pb-3.5 bg-console-navy text-white flex items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold text-white">Produksi &amp; Pengantaran</h1>
            <p className="text-xs text-sky-100 mt-0.5">
              Rekap porsi masak otomatis &amp; daftar antar kurir
            </p>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-sky-100 text-[11px] font-bold">
            Fitur Pro
          </span>
        </header>

        <div className="flex-1 px-3.5 pt-3.5 flex flex-col gap-3.5">
          {/* Preview Buram Terbatas */}
          <div
            aria-hidden="true"
            className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 select-none pointer-events-none blur-[3px] opacity-55 shadow-xs"
          >
            <div className="flex justify-between text-xs font-bold">
              <span>Hari Ini · Slot Siang</span>
              <span>12 Porsi Masak</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center border-t border-slate-100 pt-2">
              <div>
                <span className="block text-lg font-bold">13</span>
                <span className="text-[10px]">Aktif</span>
              </div>
              <div>
                <span className="block text-lg font-bold">1</span>
                <span className="text-[10px]">Skip</span>
              </div>
              <div>
                <span className="block text-lg font-bold">12</span>
                <span className="text-[10px]">Total</span>
              </div>
            </div>
            <div className="text-xs space-y-1 border-t border-slate-100 pt-2">
              <p>Kos Putra Melati · Tidak Pedas</p>
              <p>Wisma Baskoro · Pisah Sambal</p>
            </div>
          </div>

          {/* Panel Kunci & CTA Upgrade ke Pro */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-4 shadow-[0_4px_14px_-4px_rgba(15,23,42,0.1)]">
            <div className="w-11 h-11 rounded-2xl bg-console-navy text-white flex items-center justify-center">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-base font-bold text-slate-900">
                Tab Produksi Terkunci di Paket Free
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Upgrade ke <strong>Paket Pro</strong> untuk membuka hitungan masak otomatis dan
                daftar antar kurir bebas salah porsi:
              </p>
            </div>

            <ul className="space-y-2 text-xs text-slate-700">
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>Kuota pelanggan aktif tanpa batas (bebas dari limit 15 pelanggan)</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>
                  Rumus masak otomatis (<strong>Aktif − Skip Disetujui</strong>) beserta highlight
                  catatan Tidak Pedas / Pisah Sambal
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>
                  Checklist kurir <strong>Daftar Antar</strong> per kos dengan tombol{' '}
                  <strong>Tandai Terkirim</strong>
                </span>
              </li>
            </ul>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={onOpenProQris}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-brand-orange hover:bg-brand-orange-dark text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer tabular-nums shadow-xs"
              >
                <Crown className="w-4 h-4" aria-hidden="true" />
                Upgrade ke Pro — {formatRupiah(PRO_PLAN_PRICE)}/bln
              </button>

              <button
                type="button"
                onClick={onOpenSettings}
                className="w-full min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 inline-flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5" aria-hidden="true" />
                Atau buka Pengaturan untuk switch cepat demo
              </button>
            </div>
          </section>
        </div>
      </div>
    );
  }

  // =========================================================
  // STATE TERBUKA PENUH: MODE PAKET PRO (BR-05)
  // =========================================================
  return (
    <div className="flex-1 flex flex-col bg-canvas pb-6">
      {/* Header Navy Gelap + Sub-Tab */}
      <header className="px-4 pt-4 pb-3.5 bg-console-navy text-white space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold text-white">Produksi &amp; Pengantaran</h1>
            <p className="text-xs text-sky-100 mt-0.5">
              Kalkulasi porsi dapur &amp; checklist kurir harian
            </p>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-bold">
            <Crown className="w-3 h-3" aria-hidden="true" />
            Pro
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Mode tampilan produksi"
          className="grid grid-cols-2 gap-1.5 bg-console-navy-dark p-1 rounded-xl"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'rekap'}
            onClick={() => setSubTab('rekap')}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer ${
              subTab === 'rekap' ? 'bg-white text-slate-900 shadow-xs' : 'text-sky-100 hover:text-white'
            }`}
          >
            <ChefHat className="w-3.5 h-3.5" aria-hidden="true" />
            Rekap Porsi
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'delivery'}
            onClick={() => setSubTab('delivery')}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer tabular-nums ${
              subTab === 'delivery' ? 'bg-white text-slate-900 shadow-xs' : 'text-sky-100 hover:text-white'
            }`}
          >
            <Truck className="w-3.5 h-3.5" aria-hidden="true" />
            Daftar Antar ({summary.deliveredCount}/{summary.totalCookCount})
          </button>
        </div>
      </header>

      {/* Filter Bar Tanggal & Slot */}
      <div className="px-3.5 py-3 bg-white border-b border-slate-200/80 space-y-2.5">
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Pilih tanggal produksi">
          {dateOptions.map((opt) => {
            const active = selectedDate === opt.date;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedDate(opt.date)}
                className={`min-h-[44px] px-2 py-1.5 rounded-xl border text-center transition-colors duration-150 cursor-pointer ${
                  active
                    ? 'border-console-navy bg-console-navy text-white shadow-xs'
                    : 'border-slate-200 bg-canvas text-slate-700 hover:bg-slate-200/60'
                }`}
              >
                <span className="block text-xs font-bold">{opt.shortLabel}</span>
                <span
                  className={`block text-[10px] tabular-nums ${
                    active ? 'text-sky-100' : 'text-slate-500'
                  }`}
                >
                  {formatDateIndo(opt.date, { includeDay: false }).replace(' 2026', '')}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Pilih slot waktu makan">
          {managedCatering.slots.map((slot) => {
            const active = selectedSlotId === slot.id;
            const slotTotal = slotTotalsOnDate[slot.id] ?? 0;
            return (
              <button
                key={slot.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedSlotId(slot.id)}
                className={`min-h-[36px] px-2.5 py-1.5 rounded-full border-2 text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors duration-150 cursor-pointer tabular-nums ${
                  active
                    ? 'border-brand-orange bg-orange-50 text-brand-orange'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>{slot.label}</span>
                <span className="text-[11px] opacity-85">({slotTotal})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SUB-TAB 1: REKAP PORSI MASAK */}
      {subTab === 'rekap' ? (
        <div className="px-3.5 pt-3.5 space-y-3.5">
          {/* Kartu Rumus Eksplisit BR-05 */}
          <section className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border border-slate-200/70 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              Kalkulasi Masak · Slot {selectedSlotMeta?.label} ({selectedSlotMeta?.time} WIB)
            </h2>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-canvas border border-slate-200/80 py-3 px-1.5">
                <span className="block text-[10px] font-semibold text-slate-500">
                  Langganan Aktif
                </span>
                <span className="block text-xl font-bold text-slate-900 tabular-nums font-display mt-0.5">
                  {summary.activeCount}
                </span>
              </div>
              <div className="rounded-xl bg-rose-50/70 border border-rose-200/80 py-3 px-1.5">
                <span className="block text-[10px] font-semibold text-rose-800">
                  Skip Disetujui
                </span>
                <span className="block text-xl font-bold text-rose-700 tabular-nums font-display mt-0.5">
                  &minus;{summary.approvedSkipCount}
                </span>
              </div>
              <div className="rounded-xl bg-console-navy text-white py-3 px-1.5">
                <span className="block text-[10px] font-semibold text-sky-100">Total Masak</span>
                <span className="block text-2xl font-bold text-white tabular-nums font-display mt-0.5">
                  {summary.totalCookCount}
                </span>
              </div>
            </div>

            <div className="px-3 py-2 rounded-xl bg-canvas text-[11px] text-slate-600 text-center tabular-nums">
              Rumus: <strong>{summary.activeCount}</strong> Langganan Aktif &minus;{' '}
              <strong>{summary.approvedSkipCount}</strong> Skip Disetujui ={' '}
              <strong className="text-console-navy">{summary.totalCookCount} Porsi Masak</strong>
            </div>

            {summary.pendingSkipCount > 0 && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 flex items-start gap-2 text-xs text-amber-950">
                <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="leading-relaxed">
                  Ada <strong>{summary.pendingSkipCount} pengajuan Skip Menunggu</strong> pada slot
                  ini. Angka masak belum berkurang sampai disetujui di tab Pesanan.
                </p>
              </div>
            )}
          </section>

          {/* Kartu Rincian per Varian */}
          <section className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border border-slate-200/70 space-y-2.5">
            <h2 className="text-sm font-bold text-slate-900">Rincian per Varian Paket</h2>
            {summary.variantBreakdown.length === 0 ? (
              <p className="text-xs text-slate-600">Tidak ada porsi masak pada slot ini.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {summary.variantBreakdown.map((v) => (
                  <div
                    key={v.name}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between text-xs"
                  >
                    <span className="font-semibold text-slate-800">{v.name}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-canvas font-bold text-slate-900 tabular-nums">
                      {v.count} porsi
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Kartu Highlight Catatan Khusus Dapur */}
          <section className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border border-slate-200/70 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Catatan Khusus Dapur</h2>
            <div className="flex flex-wrap gap-2">
              {summary.preferenceBreakdown.map((pref) => (
                <span
                  key={pref.label}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100 border border-amber-300 text-amber-950 text-xs font-bold tabular-nums"
                >
                  <span>{pref.label}</span>
                  <span className="px-1.5 py-0.5 rounded-md bg-white/80 text-amber-950 text-[11px]">
                    {pref.count} porsi
                  </span>
                </span>
              ))}
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-canvas border border-slate-200 text-slate-700 text-xs font-semibold tabular-nums">
                Standar: {summary.withoutSpecialNoteCount} porsi
              </span>
            </div>

            <button
              type="button"
              onClick={() => setSubTab('delivery')}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-console-navy hover:bg-console-navy-dark text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer tabular-nums"
            >
              <Truck className="w-4 h-4" aria-hidden="true" />
              Buka Daftar Antar Slot {selectedSlotMeta?.label} ({summary.totalCookCount} Tujuan)
            </button>
          </section>
        </div>
      ) : (
        /* SUB-TAB 2: DAFTAR ANTAR KURIR (1-Second Scannable Cards) */
        <div className="px-3.5 pt-3.5 space-y-3">
          <div className="flex items-center justify-between px-0.5 text-xs">
            <span className="font-bold text-slate-700">
              {formatDateIndo(selectedDate, { includeDay: false, includeRelative: true })} · Slot{' '}
              {selectedSlotMeta?.label}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 font-bold text-emerald-800 tabular-nums">
              {summary.deliveredCount}/{summary.totalCookCount} Terkirim
            </span>
          </div>

          {summary.approvedSkipCount > 0 && (
            <div className="rounded-xl px-3 py-2 bg-white border border-slate-200 text-[11px] text-slate-600">
              {summary.approvedSkipCount} pelanggan yang skip-nya telah disetujui otomatis
              dikeluarkan dari daftar antar ini.
            </div>
          )}

          {summary.deliveries.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center space-y-2 shadow-xs">
              <p className="text-sm font-bold text-slate-900">Tidak Ada Pengantaran pada Slot Ini</p>
              <p className="text-xs text-slate-600">
                Pilih slot waktu makan lain untuk melihat daftar alamat pengantaran mahasiswa.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {summary.deliveries.map((item) => {
                const isDelivered = item.status === 'Terkirim';

                return (
                  <article
                    key={item.id}
                    className={`bg-white rounded-2xl p-4 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border space-y-3 ${
                      isDelivered ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200/70'
                    }`}
                  >
                    {/* Baris 1: Nama Tebal + Varian + Status/Tombol */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h2 className="text-base font-bold text-slate-900 leading-tight">
                            {item.customerName}
                          </h2>
                          {item.isCurrentStudent && (
                            <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-950 text-[10px] font-bold">
                              Akun Demo
                            </span>
                          )}
                          {item.status === 'Skip Menunggu' && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-950 text-[10px] font-bold">
                              Skip Menunggu
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-semibold text-slate-600 mt-0.5">
                          Paket {item.variantName}
                        </p>
                      </div>

                      {isDelivered ? (
                        <span className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Terkirim
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => markDeliveryDelivered(item.id)}
                          className="shrink-0 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-console-navy hover:bg-console-navy-dark text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer"
                        >
                          <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                          Tandai Terkirim
                        </button>
                      )}
                    </div>

                    {/* Highlight Chip Catatan Khusus (mudah dipindai < 1 detik) */}
                    {item.preferences.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {item.preferences.map((pref) => (
                          <span
                            key={pref}
                            className="px-2.5 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-950 text-xs font-bold"
                          >
                            {pref}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Alamat Kos Tebal + Catatan Titip */}
                    <div className="rounded-xl bg-canvas px-3 py-2.5 flex items-start gap-2 text-xs">
                      <MapPin
                        className="w-4 h-4 text-console-navy shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 leading-snug">{item.address}</p>
                        <p className="text-slate-600 mt-0.5">Titip: {item.dropoffNote}</p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

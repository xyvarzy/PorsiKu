import React, { useState } from 'react';
import {
  CalendarCheck2,
  ChevronDown,
  ChevronUp,
  MapPin,
  ReceiptText,
  ShieldCheck,
  Ticket,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  DEFAULT_MENU_IMAGE,
  formatDateIndo,
  formatRupiah,
  getCateringDisplayMeta,
} from '../../data/mockData';

export default function SubsPage() {
  const {
    activeStudentSubscription,
    studentPortionCredits,
    studentInvoices,
    studentSkipQuota,
    getCateringById,
    finishSubscriptionPeriod,
    setStudentTab,
  } = useApp();

  const [expandedInvoiceId, setExpandedInvoiceId] = useState(null);
  const [confirmEndPeriod, setConfirmEndPeriod] = useState(false);

  const totalCredits = studentPortionCredits.reduce((sum, item) => sum + item.count, 0);
  const activeCatering = activeStudentSubscription
    ? getCateringById(activeStudentSubscription.cateringId)
    : null;
  const activeCateringMeta = activeCatering ? getCateringDisplayMeta(activeCatering) : null;

  const handleFinishPeriod = () => {
    if (!activeStudentSubscription) return;
    if (!confirmEndPeriod) {
      setConfirmEndPeriod(true);
      window.setTimeout(() => setConfirmEndPeriod(false), 3500);
      return;
    }
    finishSubscriptionPeriod(activeStudentSubscription.id);
    setConfirmEndPeriod(false);
  };

  return (
    <div className="flex-1 flex flex-col bg-canvas pb-6">
      <header className="px-4 pt-4 pb-3.5 bg-white border-b border-slate-200/80">
        <h1 className="text-xl font-bold text-slate-900">Langganan &amp; Kredit</h1>
        <p className="text-xs text-slate-600 mt-0.5">
          Paket makan aktif, dompet kredit porsi, dan riwayat tagihan
        </p>
      </header>

      <div className="px-3.5 pt-3.5 space-y-3.5">
        {/* 1. Kartu Saldo Kredit Porsi ala Voucher / Dompet Digital Modern */}
        <section
          aria-label="Dompet Saldo Kredit Porsi"
          className="rounded-2xl overflow-hidden shadow-[0_6px_20px_-8px_rgba(234,88,12,0.35)] border border-orange-200/80 bg-white"
        >
          {/* Header Voucher Gradien Oranye Hangat */}
          <div className="bg-gradient-to-r from-[#EA580C] to-[#C2410C] px-4 py-4 text-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-xl bg-white/15 inline-flex items-center justify-center shrink-0">
                <Ticket className="w-5 h-5 text-amber-200" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-orange-100">Dompet Kredit Porsi</p>
                <p className="text-lg font-bold tabular-nums font-display leading-tight mt-0.5">
                  {totalCredits > 0 ? `+${totalCredits} Kredit Porsi` : '0 Kredit Tersedia'}
                </p>
              </div>
            </div>
            <span className="shrink-0 px-2.5 py-1 rounded-full bg-white/20 text-[11px] font-bold text-white">
              Voucher
            </span>
          </div>

          {/* Garis Perforasi Tiket dengan Notch */}
          <div className="relative flex items-center bg-white" aria-hidden="true">
            <span className="w-3.5 h-3.5 rounded-full bg-canvas -ml-2 shrink-0 border-r border-slate-200" />
            <div className="flex-1 border-t-2 border-dashed border-slate-200 mx-1" />
            <span className="w-3.5 h-3.5 rounded-full bg-canvas -mr-2 shrink-0 border-l border-slate-200" />
          </div>

          {/* Isi Voucher */}
          <div className="p-4 pt-3 space-y-2.5 bg-white">
            {studentPortionCredits.length > 0 ? (
              <>
                <div className="divide-y divide-slate-100">
                  {studentPortionCredits.map((credit) => (
                    <div
                      key={credit.id}
                      className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {credit.cateringName}
                        </p>
                        <p className="text-xs text-slate-600 tabular-nums mt-0.5">
                          Khusus Slot <strong>{credit.slotLabel}</strong> · Senilai{' '}
                          {formatRupiah(credit.valuePerPortion)}/porsi
                        </p>
                      </div>
                      <span className="shrink-0 px-2.5 py-1 rounded-xl bg-orange-50 border border-orange-200 text-brand-orange text-xs font-bold tabular-nums">
                        +{credit.count} Kredit Porsi
                      </span>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed pt-1 border-t border-slate-100">
                  Terikat pada mitra katering &amp; slot makan yang sama. Otomatis muncul sebagai
                  potongan harga saat perpanjangan paket.
                </p>
              </>
            ) : (
              <p className="text-xs text-slate-600 leading-relaxed">
                Belum ada saldo kredit porsi. Setiap pengajuan skip makan yang disetujui mitra
                otomatis menjadi voucher <strong className="text-slate-900">+1 Kredit Porsi</strong>{' '}
                di dompet ini.
              </p>
            )}
          </div>
        </section>

        {/* 2. Paket Langganan Aktif Saat Ini */}
        <section className="space-y-2">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-sm font-bold text-slate-900">Paket Langganan Aktif</h2>
            {activeStudentSubscription && (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
                Aktif · Lunas
              </span>
            )}
          </div>

          {activeStudentSubscription ? (
            <div className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border border-slate-200/70 space-y-3.5">
              <div className="flex items-center gap-3">
                <img
                  src={activeCateringMeta?.image || DEFAULT_MENU_IMAGE}
                  alt={activeStudentSubscription.cateringName}
                  onError={(e) => {
                    e.currentTarget.src = DEFAULT_MENU_IMAGE;
                  }}
                  className="w-14 h-14 rounded-xl object-cover shrink-0 bg-slate-100"
                />
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-slate-900 truncate">
                    {activeStudentSubscription.cateringName}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
                    Paket {activeStudentSubscription.periodLabel} (
                    {activeStudentSubscription.activeDaysCount} hari aktif)
                  </p>
                  <p className="text-[11px] font-medium text-brand-orange tabular-nums mt-0.5">
                    {formatDateIndo(activeStudentSubscription.startDate, { includeDay: false })} –{' '}
                    {formatDateIndo(activeStudentSubscription.endDate, { includeDay: false })}
                  </p>
                </div>
              </div>

              <dl className="rounded-xl bg-canvas px-3 py-2 divide-y divide-slate-200/70 text-xs">
                <div className="py-2 flex items-center justify-between gap-3">
                  <dt className="text-slate-500">Varian Menu</dt>
                  <dd className="font-bold text-slate-900">
                    {activeStudentSubscription.variantName}
                  </dd>
                </div>
                <div className="py-2 flex items-center justify-between gap-3">
                  <dt className="text-slate-500">Slot Makan</dt>
                  <dd className="font-bold text-slate-900 capitalize">
                    {activeStudentSubscription.slotIds.join(', ')}
                  </dd>
                </div>
                <div className="py-2 flex items-center justify-between gap-3">
                  <dt className="text-slate-500">Preferensi</dt>
                  <dd className="font-semibold text-slate-900">
                    {activeStudentSubscription.preferences.length > 0
                      ? activeStudentSubscription.preferences.join(', ')
                      : 'Standar'}
                  </dd>
                </div>
                <div className="py-2 flex items-center justify-between gap-3">
                  <dt className="text-slate-500">Sisa Kuota Skip</dt>
                  <dd className="font-bold text-slate-900 tabular-nums">
                    {studentSkipQuota.remaining} dari {studentSkipQuota.max} slot
                  </dd>
                </div>
              </dl>

              <div className="flex items-start gap-2 text-xs text-slate-700">
                <MapPin className="w-4 h-4 text-brand-orange shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-slate-900">{activeStudentSubscription.address}</p>
                  <p className="text-slate-500 mt-0.5">
                    Titip: {activeStudentSubscription.dropoffNote}
                  </p>
                </div>
              </div>

              <div className="pt-1 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStudentTab('schedule')}
                  className="flex-1 min-h-[42px] px-3.5 py-2 rounded-xl bg-brand-orange hover:bg-brand-orange-dark text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer"
                >
                  <CalendarCheck2 className="w-4 h-4" aria-hidden="true" />
                  Buka Jadwal
                </button>
                <button
                  type="button"
                  onClick={handleFinishPeriod}
                  className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                    confirmEndPeriod
                      ? 'border-rose-600 bg-rose-600 text-white'
                      : 'border-slate-200 bg-canvas text-slate-700 hover:bg-slate-200/70'
                  }`}
                  title="Simulasikan periode selesai untuk menguji daftar ulang dengan Kredit Porsi"
                >
                  {confirmEndPeriod ? 'Konfirmasi?' : 'Simulasi Selesai'}
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-5 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border border-slate-200/70 space-y-2.5">
              <p className="text-sm font-bold text-slate-900">Belum ada paket aktif saat ini</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Temukan katering terdekat di area Tembalang atau Banyumanik dan mulai atur jadwal
                makan rutin Anda.
              </p>
              <button
                type="button"
                onClick={() => setStudentTab('explore')}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-brand-orange hover:bg-brand-orange-dark text-white text-xs font-bold transition-colors duration-150 cursor-pointer"
              >
                Pilih Paket di Eksplor
              </button>
            </div>
          )}
        </section>

        {/* 3. Riwayat Pembayaran / Invoice Simulasi */}
        <section className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900 px-0.5 flex items-center gap-1.5">
            <ReceiptText className="w-4 h-4 text-slate-700" aria-hidden="true" />
            Riwayat Pembayaran
          </h2>

          {studentInvoices.length === 0 ? (
            <div className="bg-white rounded-2xl p-4 text-xs text-slate-600 shadow-xs">
              Belum ada riwayat transaksi.
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border border-slate-200/70 divide-y divide-slate-100 overflow-hidden">
              {studentInvoices.map((inv) => {
                const isExpanded = expandedInvoiceId === inv.id;
                const isLunasAktif = inv.status === 'Lunas';

                return (
                  <div key={inv.id}>
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() =>
                        setExpandedInvoiceId((prev) => (prev === inv.id ? null : inv.id))
                      }
                      className="w-full px-4 py-3.5 text-left hover:bg-slate-50 transition-colors duration-150 flex items-start justify-between gap-3 cursor-pointer"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-slate-900">
                            {inv.cateringName}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isLunasAktif
                                ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                                : 'bg-slate-100 border border-slate-200 text-slate-600'
                            }`}
                          >
                            {inv.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 truncate">{inv.title}</p>
                        <p className="text-[11px] text-slate-500 tabular-nums">{inv.periodRange}</p>
                      </div>

                      <div className="shrink-0 text-right space-y-1">
                        <p className="text-sm font-bold text-slate-900 tabular-nums">
                          {formatRupiah(inv.totalPaid)}
                        </p>
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-brand-orange">
                          Rincian
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="px-4 py-3 bg-canvas border-t border-slate-100 space-y-2 text-xs">
                        <div className="flex justify-between text-slate-600 tabular-nums">
                          <span>No. Invoice</span>
                          <span className="font-semibold text-slate-900">{inv.id}</span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>Metode Bayar</span>
                          <span className="font-semibold text-slate-900">{inv.paymentMethod}</span>
                        </div>
                        <div className="flex justify-between text-slate-600 tabular-nums">
                          <span>Subtotal Paket</span>
                          <span>{formatRupiah(inv.subtotal)}</span>
                        </div>
                        {inv.creditDiscount > 0 && (
                          <div className="flex justify-between text-emerald-700 font-semibold tabular-nums">
                            <span>Potongan Kredit Porsi</span>
                            <span>-{formatRupiah(inv.creditDiscount)}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-slate-600 tabular-nums">
                          <span>Biaya Layanan Aplikasi</span>
                          <span>{formatRupiah(inv.serviceFee)}</span>
                        </div>
                        <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-slate-900 tabular-nums">
                          <span>Total Dibayar</span>
                          <span>{formatRupiah(inv.totalPaid)}</span>
                        </div>
                        <div className="pt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-emerald-800">
                          <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Dijamin sistem Escrow PorsiKu</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

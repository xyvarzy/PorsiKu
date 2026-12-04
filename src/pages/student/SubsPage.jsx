import React, { useState } from 'react';
import {
  CalendarCheck2,
  ChevronDown,
  ChevronUp,
  Coins,
  MapPin,
  ReceiptText,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDateIndo, formatRupiah } from '../../data/mockData';

export default function SubsPage() {
  const {
    activeStudentSubscription,
    studentPortionCredits,
    studentInvoices,
    studentSkipQuota,
    finishSubscriptionPeriod,
    setStudentTab,
  } = useApp();

  const [expandedInvoiceId, setExpandedInvoiceId] = useState(null);
  const [confirmEndPeriod, setConfirmEndPeriod] = useState(false);

  const totalCredits = studentPortionCredits.reduce((sum, item) => sum + item.count, 0);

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
    <div className="flex-1 flex flex-col bg-white">
      <header className="px-4 pt-4 pb-3.5 border-b border-slate-200">
        <h1 className="text-xl font-bold text-slate-900">Langganan &amp; Kredit</h1>
        <p className="text-xs text-slate-600 mt-0.5">
          Informasi paket aktif, saldo kredit porsi, dan riwayat pembayaran
        </p>
      </header>

      <div className="flex-1 divide-y divide-slate-200">
        {/* 1. Paket Langganan Aktif Saat Ini */}
        <section className="px-4 py-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900">Paket Saat Ini</h2>
            {activeStudentSubscription && (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold">
                Aktif
              </span>
            )}
          </div>

          {activeStudentSubscription ? (
            <div className="border border-slate-200 rounded-lg p-4 space-y-3.5 bg-white">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {activeStudentSubscription.cateringName}
                </h3>
                <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
                  Paket {activeStudentSubscription.periodLabel} ({activeStudentSubscription.activeDaysCount} hari aktif) ·{' '}
                  {formatDateIndo(activeStudentSubscription.startDate, { includeDay: false })} –{' '}
                  {formatDateIndo(activeStudentSubscription.endDate, { includeDay: false })}
                </p>
              </div>

              <dl className="divide-y divide-slate-100 border-t border-b border-slate-100 text-xs">
                <div className="py-2 flex items-center justify-between gap-3">
                  <dt className="text-slate-600">Varian Menu</dt>
                  <dd className="font-semibold text-slate-900">
                    {activeStudentSubscription.variantName}
                  </dd>
                </div>
                <div className="py-2 flex items-center justify-between gap-3">
                  <dt className="text-slate-600">Slot Diambil</dt>
                  <dd className="font-semibold text-slate-900 capitalize">
                    {activeStudentSubscription.slotIds.join(', ')}
                  </dd>
                </div>
                <div className="py-2 flex items-center justify-between gap-3">
                  <dt className="text-slate-600">Preferensi</dt>
                  <dd className="font-medium text-slate-900">
                    {activeStudentSubscription.preferences.length > 0
                      ? activeStudentSubscription.preferences.join(', ')
                      : 'Standar (tanpa catatan)'}
                  </dd>
                </div>
                <div className="py-2 flex items-center justify-between gap-3">
                  <dt className="text-slate-600">Sisa Kuota Skip</dt>
                  <dd className="font-semibold text-slate-900 tabular-nums">
                    {studentSkipQuota.remaining} dari {studentSkipQuota.max} slot
                  </dd>
                </div>
              </dl>

              <div className="flex items-start gap-2 text-xs text-slate-700">
                <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-medium text-slate-900">{activeStudentSubscription.address}</p>
                  <p className="text-slate-600 mt-0.5">
                    Catatan titip: {activeStudentSubscription.dropoffNote}
                  </p>
                </div>
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStudentTab('schedule')}
                  className="flex-1 min-h-[42px] px-3.5 py-2 rounded-md bg-brand-amber-strong hover:bg-amber-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer"
                >
                  <CalendarCheck2 className="w-4 h-4" aria-hidden="true" />
                  Buka Jadwal Makan
                </button>
                <button
                  type="button"
                  onClick={handleFinishPeriod}
                  className={`min-h-[42px] px-3 py-2 rounded-md border text-xs font-medium transition-colors duration-150 cursor-pointer ${
                    confirmEndPeriod
                      ? 'border-rose-600 bg-rose-600 text-white font-semibold'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                  title="Simulasikan periode selesai untuk menguji daftar ulang dengan Kredit Porsi"
                >
                  {confirmEndPeriod ? 'Konfirmasi Selesai?' : 'Simulasi Selesai'}
                </button>
              </div>
            </div>
          ) : (
            <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 space-y-2.5">
              <p className="text-sm font-semibold text-slate-900">
                Tidak ada langganan aktif saat ini
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Pilih salah satu mitra katering di sekitar kampus dan sesuaikan slot makan harian
                Anda. Jika memiliki Saldo Kredit Porsi, Anda dapat memakainya saat checkout.
              </p>
              <button
                type="button"
                onClick={() => setStudentTab('explore')}
                className="min-h-[42px] px-4 py-2 rounded-md bg-brand-amber-strong hover:bg-amber-800 text-white text-xs font-semibold transition-colors duration-150 cursor-pointer"
              >
                Pilih Paket di Eksplor
              </button>
            </div>
          )}
        </section>

        {/* 2. Kotak Saldo Kredit Porsi (Terikat Katering & Slot) */}
        <section className="px-4 py-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Coins className="w-4 h-4 text-amber-700" aria-hidden="true" />
              Saldo Kredit Porsi
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-950 text-xs font-bold tabular-nums">
              {totalCredits > 0 ? `+${totalCredits} Kredit Porsi` : '0 Kredit'}
            </span>
          </div>

          {studentPortionCredits.length > 0 ? (
            <div className="space-y-2.5">
              <div className="border border-amber-300 rounded-lg divide-y divide-amber-200/80 bg-amber-50/60">
                {studentPortionCredits.map((credit) => (
                  <div
                    key={credit.id}
                    className="px-3.5 py-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">{credit.cateringName}</p>
                      <p className="text-xs text-slate-700 mt-0.5 tabular-nums">
                        Khusus Slot <strong>{credit.slotLabel}</strong> · Senilai{' '}
                        {formatRupiah(credit.valuePerPortion)}/porsi
                      </p>
                    </div>
                    <span className="shrink-0 px-2.5 py-1 rounded-md bg-amber-700 text-white text-xs font-bold tabular-nums">
                      +{credit.count} Kredit Porsi
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Kredit porsi berlaku untuk perpanjangan langganan pada mitra katering dan slot waktu
                makan yang sama.
              </p>
            </div>
          ) : (
            <div className="border border-slate-200 rounded-lg p-3.5 bg-slate-50 text-xs text-slate-600 leading-relaxed">
              Belum ada kredit porsi tersimpan. Setiap pengajuan skip makan yang disetujui mitra
              katering akan otomatis menambah <strong className="text-slate-800">+1 Kredit Porsi</strong> di sini.
            </div>
          )}
        </section>

        {/* 3. Riwayat Pembayaran / Invoice Simulasi */}
        <section className="px-4 py-5 space-y-3">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ReceiptText className="w-4 h-4 text-slate-700" aria-hidden="true" />
            Riwayat Pembayaran
          </h2>

          {studentInvoices.length === 0 ? (
            <p className="text-xs text-slate-600">Belum ada riwayat transaksi.</p>
          ) : (
            <div className="border border-slate-200 rounded-lg divide-y divide-slate-200 overflow-hidden">
              {studentInvoices.map((inv) => {
                const isExpanded = expandedInvoiceId === inv.id;
                const isLunasAktif = inv.status === 'Lunas';

                return (
                  <div key={inv.id} className="bg-white">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() =>
                        setExpandedInvoiceId((prev) => (prev === inv.id ? null : inv.id))
                      }
                      className="w-full px-3.5 py-3 text-left hover:bg-slate-50 transition-colors duration-150 flex items-start justify-between gap-3 cursor-pointer"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-slate-900">
                            {inv.cateringName}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              isLunasAktif
                                ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                                : 'bg-slate-100 border border-slate-200 text-slate-700'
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
                        <span className="inline-flex items-center gap-0.5 text-[11px] text-slate-500">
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
                      <div className="px-3.5 py-3 bg-slate-50 border-t border-slate-100 space-y-2 text-xs">
                        <div className="flex justify-between text-slate-600 tabular-nums">
                          <span>No. Invoice</span>
                          <span className="font-medium text-slate-900">{inv.id}</span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>Metode Bayar</span>
                          <span className="font-medium text-slate-900">{inv.paymentMethod}</span>
                        </div>
                        <div className="flex justify-between text-slate-600 tabular-nums">
                          <span>Subtotal Paket</span>
                          <span>{formatRupiah(inv.subtotal)}</span>
                        </div>
                        {inv.creditDiscount > 0 && (
                          <div className="flex justify-between text-emerald-800 font-medium tabular-nums">
                            <span>Potongan Kredit Porsi</span>
                            <span>-{formatRupiah(inv.creditDiscount)}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-slate-600 tabular-nums">
                          <span>Biaya Layanan Aplikasi</span>
                          <span>{formatRupiah(inv.serviceFee)}</span>
                        </div>
                        <div className="pt-1.5 border-t border-slate-200 flex justify-between font-bold text-slate-900 tabular-nums">
                          <span>Total Dibayar</span>
                          <span>{formatRupiah(inv.totalPaid)}</span>
                        </div>
                        <div className="pt-1 flex items-center gap-1.5 text-[11px] text-emerald-800">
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

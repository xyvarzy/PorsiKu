import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Lock,
  Moon,
  SkipForward,
  Sun,
  Sunrise,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDateIndo, parseLocalDate } from '../../data/mockData';

const QUICK_SKIP_REASONS = [
  'Ada kuliah / praktikum sampai sore',
  'Acara kepanitiaan kampus',
  'Sedang pulang ke rumah',
];

const SHORT_DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function SlotTimeIcon({ slotId }) {
  if (slotId === 'pagi') {
    return (
      <span className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-700 inline-flex items-center justify-center shrink-0">
        <Sunrise className="w-5 h-5" aria-hidden="true" />
      </span>
    );
  }
  if (slotId === 'malam') {
    return (
      <span className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 text-console-navy inline-flex items-center justify-center shrink-0">
        <Moon className="w-5 h-5" aria-hidden="true" />
      </span>
    );
  }
  return (
    <span className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-200/80 text-brand-orange inline-flex items-center justify-center shrink-0">
      <Sun className="w-5 h-5" aria-hidden="true" />
    </span>
  );
}

function ScheduleStatusBadge({ status }) {
  switch (status) {
    case 'Terkirim':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
          <Truck className="w-3 h-3" aria-hidden="true" />
          Terkirim
        </span>
      );
    case 'Skip Menunggu':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-300 text-amber-950 text-[11px] font-bold">
          <Clock className="w-3 h-3" aria-hidden="true" />
          Skip Menunggu
        </span>
      );
    case 'Skip Disetujui':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
          Skip Disetujui
        </span>
      );
    case 'Skip Ditolak':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-800 text-[11px] font-bold">
          <XCircle className="w-3 h-3" aria-hidden="true" />
          Skip Ditolak
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-semibold">
          Terjadwal
        </span>
      );
  }
}

export default function SchedulePage() {
  const {
    activeStudentSubscription,
    studentSchedule,
    studentSkipQuota,
    getCateringById,
    requestSkipSlot,
    setStudentTab,
    simulatedToday,
    simulatedTomorrow,
  } = useApp();

  const [selectedDate, setSelectedDate] = useState(null);
  const [skipModalItem, setSkipModalItem] = useState(null);
  const [skipReason, setSkipReason] = useState('');
  const [feedbackBanner, setFeedbackBanner] = useState(null);

  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (skipModalItem && !dialog.open) {
      dialog.showModal();
    } else if (!skipModalItem && dialog.open) {
      dialog.close();
    }
  }, [skipModalItem]);

  const activeCatering = useMemo(
    () =>
      activeStudentSubscription
        ? getCateringById(activeStudentSubscription.cateringId)
        : null,
    [activeStudentSubscription, getCateringById]
  );

  // Kumpulan tanggal unik untuk Horizontal Date Strip
  const dateSummaries = useMemo(() => {
    const map = new Map();
    studentSchedule.forEach((item) => {
      if (!map.has(item.date)) {
        const d = parseLocalDate(item.date);
        map.set(item.date, {
          date: item.date,
          shortDay: SHORT_DAY_NAMES[d.getDay()],
          dayNum: d.getDate(),
          items: [],
        });
      }
      map.get(item.date).items.push(item);
    });
    return Array.from(map.values());
  }, [studentSchedule]);

  // Pastikan tanggal terpilih selalu valid
  useEffect(() => {
    if (dateSummaries.length === 0) {
      setSelectedDate(null);
      return;
    }
    const exists = dateSummaries.some((d) => d.date === selectedDate);
    if (!exists) {
      const todayEntry = dateSummaries.find((d) => d.date === simulatedToday);
      setSelectedDate(todayEntry ? todayEntry.date : dateSummaries[0].date);
    }
  }, [dateSummaries, selectedDate, simulatedToday]);

  const activeDayGroup = useMemo(() => {
    if (!selectedDate) return dateSummaries[0] || null;
    return dateSummaries.find((d) => d.date === selectedDate) || dateSummaries[0] || null;
  }, [dateSummaries, selectedDate]);

  if (!activeStudentSubscription) {
    return (
      <div className="flex-1 flex flex-col bg-canvas">
        <header className="px-4 pt-4 pb-3.5 bg-white border-b border-slate-200/80">
          <h1 className="text-xl font-bold text-slate-900">Jadwal Makan</h1>
          <p className="text-xs text-slate-600 mt-0.5">
            Pantau pengantaran harian dan ajukan skip sebelum batas jam
          </p>
        </header>

        <div className="flex-1 px-5 py-14 flex flex-col items-center justify-center">
          <div className="w-full bg-white rounded-2xl p-6 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border border-slate-200/70 text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-orange-50 text-brand-orange flex items-center justify-center">
              <CalendarDays className="w-7 h-7" aria-hidden="true" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Belum Ada Jadwal Aktif</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Pilih paket katering terlebih dahulu di tab Eksplor untuk membentuk jadwal pengantaran
              otomatis sesuai jam makan Anda.
            </p>
            <button
              type="button"
              onClick={() => setStudentTab('explore')}
              className="w-full min-h-[44px] mt-1 px-4 py-2.5 rounded-xl bg-brand-orange hover:bg-brand-orange-dark text-white text-sm font-bold transition-colors duration-150 cursor-pointer"
            >
              Eksplor Katering Sekarang
            </button>
          </div>
        </div>
      </div>
    );
  }

  const cutoffHours = activeCatering?.cutoffHours || 12;

  const openSkipDialog = (item) => {
    setSkipReason('');
    setSkipModalItem(item);
  };

  const handleConfirmSkip = (e) => {
    e.preventDefault();
    if (!skipModalItem) return;
    const res = requestSkipSlot(skipModalItem.id, skipReason);
    setSkipModalItem(null);

    if (res.ok) {
      setFeedbackBanner({
        type: 'success',
        text: `Pengajuan skip ${formatDateIndo(skipModalItem.date, {
          includeDay: true,
        })} (${skipModalItem.slotLabel}) dikirim dan menunggu persetujuan mitra.`,
      });
    } else {
      setFeedbackBanner({
        type: 'error',
        text: res.error,
      });
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-canvas pb-6">
      {/* Header Jadwal + Horizontal Date Strip */}
      <header className="bg-white border-b border-slate-200/80 pt-4 pb-3 space-y-3.5">
        <div className="px-4 flex items-start justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Jadwal Makan</h1>
            <p className="text-xs text-slate-600 mt-0.5">
              {activeStudentSubscription.cateringName} · {activeStudentSubscription.variantName}
            </p>
          </div>
          <span className="shrink-0 px-2.5 py-1 rounded-full bg-canvas border border-slate-200 text-slate-700 text-[11px] font-semibold tabular-nums">
            Sen, 7 Des · 08:00
          </span>
        </div>

        {/* Ringkasan Kuota Skip & Cut-Off */}
        <div className="px-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-xl bg-canvas border border-slate-200/80 px-3 py-2">
            <span className="block text-[11px] text-slate-500">Sisa Jatah Skip</span>
            <span className="block text-sm font-bold text-slate-900 tabular-nums mt-0.5">
              {studentSkipQuota.remaining} / {studentSkipQuota.max} slot
            </span>
          </div>
          <div className="rounded-xl bg-canvas border border-slate-200/80 px-3 py-2">
            <span className="block text-[11px] text-slate-500">Batas Cut-Off Mitra</span>
            <span className="block text-sm font-bold text-brand-orange tabular-nums mt-0.5">
              Maks. H-{cutoffHours} Jam
            </span>
          </div>
        </div>

        {/* Horizontal Date Strip (Sen 7, Sel 8, Rab 9, dst.) */}
        <div className="w-full overflow-hidden">
          <div
            role="tablist"
            aria-label="Pilih tanggal jadwal makan"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar px-4 pb-0.5"
          >
            {dateSummaries.map((entry) => {
              const isSelected = activeDayGroup?.date === entry.date;
              const isToday = entry.date === simulatedToday;
              const isTomorrow = entry.date === simulatedTomorrow;
              const hasPending = entry.items.some((i) => i.status === 'Skip Menunggu');
              const hasDone = entry.items.some(
                (i) => i.status === 'Terkirim' || i.status === 'Skip Disetujui'
              );

              return (
                <button
                  key={entry.date}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedDate(entry.date)}
                  className={`shrink-0 min-w-[58px] py-2 px-2.5 rounded-2xl border flex flex-col items-center justify-center gap-0.5 transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-brand-orange border-brand-orange text-white shadow-sm'
                      : 'bg-canvas border-slate-200 text-slate-700 hover:bg-slate-200/60'
                  }`}
                >
                  <span
                    className={`text-[10px] font-semibold uppercase tracking-wide ${
                      isSelected ? 'text-orange-100' : 'text-slate-500'
                    }`}
                  >
                    {entry.shortDay}
                  </span>
                  <span className="text-base font-bold tabular-nums leading-tight font-display">
                    {entry.dayNum}
                  </span>
                  <span
                    className={`text-[9px] font-semibold leading-none ${
                      isSelected ? 'text-orange-100' : 'text-slate-500'
                    }`}
                  >
                    {isToday ? 'Hari Ini' : isTomorrow ? 'Besok' : `${entry.items.length} slot`}
                  </span>
                  {/* Indikator status titik kecil */}
                  <span className="h-1.5 mt-0.5 flex items-center justify-center">
                    {(hasPending || hasDone) && (
                      <span
                        aria-hidden="true"
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSelected
                            ? 'bg-white'
                            : hasPending
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                        }`}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Banner Umpan Balik Skip */}
      {feedbackBanner && (
        <div className="px-3.5 pt-3">
          <div
            role="status"
            className={`rounded-2xl p-3 border flex items-start justify-between gap-2 text-xs ${
              feedbackBanner.type === 'success'
                ? 'bg-amber-50 border-amber-200 text-amber-950'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            <p className="leading-relaxed">{feedbackBanner.text}</p>
            <button
              type="button"
              onClick={() => setFeedbackBanner(null)}
              aria-label="Tutup pesan status"
              className="w-6 h-6 rounded-full inline-flex items-center justify-center shrink-0 cursor-pointer hover:bg-black/5"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Daftar Kartu Slot pada Tanggal Terpilih */}
      {activeDayGroup && (
        <div className="px-3.5 pt-3.5 space-y-3">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-sm font-bold text-slate-900">
              {formatDateIndo(activeDayGroup.date, { includeDay: true, includeRelative: true })}
            </h2>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              {activeDayGroup.items.length} jadwal makan
            </span>
          </div>

          <div className="space-y-3">
            {activeDayGroup.items.map((item) => {
              const { canSkip, lockLabel } = item.skipEligibility;

              return (
                <article
                  key={item.id}
                  className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border border-slate-200/70 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <SlotTimeIcon slotId={item.slotId} />
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          Makan {item.slotLabel}
                        </h3>
                        <p className="text-xs font-medium text-slate-500 tabular-nums mt-0.5">
                          Antar pukul {item.slotTime} WIB
                        </p>
                      </div>
                    </div>
                    <ScheduleStatusBadge status={item.status} />
                  </div>

                  <div className="rounded-xl bg-canvas px-3 py-2.5 space-y-1.5">
                    <p className="text-xs text-slate-800 leading-relaxed font-medium">
                      {item.menuText}
                    </p>
                    {item.preferences?.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {item.preferences.map((pref) => (
                          <span
                            key={pref}
                            className="px-2 py-0.5 rounded-full bg-orange-100/80 text-orange-950 text-[10px] font-bold"
                          >
                            {pref}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Baris Aksi / Keterangan Status */}
                  <div className="pt-0.5 flex items-center justify-between gap-2">
                    {item.status === 'Terjadwal' && canSkip && (
                      <>
                        <span className="text-[11px] text-slate-500">
                          Bisa skip hingga H-{cutoffHours} jam
                        </span>
                        <button
                          type="button"
                          onClick={() => openSkipDialog(item)}
                          className="min-h-[38px] px-3.5 py-1.5 rounded-xl border-2 border-brand-orange bg-orange-50/70 hover:bg-orange-100 text-xs font-bold text-brand-orange inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer"
                        >
                          <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
                          Ajukan Skip
                        </button>
                      </>
                    )}

                    {item.status === 'Terjadwal' && !canSkip && (
                      <div className="w-full rounded-xl bg-rose-50/70 border border-rose-200/80 px-3 py-2 flex items-center gap-2 text-xs font-semibold text-rose-800">
                        <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{lockLabel}</span>
                      </div>
                    )}

                    {item.status === 'Skip Menunggu' && (
                      <p className="text-xs text-amber-950 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 w-full leading-relaxed">
                        Alasan: &ldquo;{item.skipReason}&rdquo; · Menunggu konfirmasi mitra katering
                      </p>
                    )}

                    {item.status === 'Skip Disetujui' && (
                      <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 w-full">
                        Disetujui mitra · +1 Kredit Porsi (Slot {item.slotLabel}) masuk ke dompet
                        langganan
                      </p>
                    )}

                    {item.status === 'Skip Ditolak' && (
                      <p className="text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 w-full">
                        Pengajuan ditolak mitra · Jatah skip dikembalikan &amp; pesanan tetap diantar
                      </p>
                    )}

                    {item.status === 'Terkirim' && (
                      <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 w-full">
                        Pesanan telah sampai di lokasi pengantaran kos Anda
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Pengajuan Skip */}
      <dialog
        ref={dialogRef}
        onCancel={(e) => {
          e.preventDefault();
          setSkipModalItem(null);
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) setSkipModalItem(null);
        }}
        aria-labelledby="skip-dialog-title"
        className="m-auto w-[calc(100%-32px)] max-w-[360px] rounded-2xl bg-white text-slate-900 p-0 border border-slate-200 shadow-2xl backdrop:bg-slate-950/60"
      >
        {skipModalItem && (
          <form onSubmit={handleConfirmSkip} className="p-5 space-y-4">
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 id="skip-dialog-title" className="text-base font-bold text-slate-900">
                  Ajukan Skip Makan
                </h2>
                <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
                  {formatDateIndo(skipModalItem.date)} · Slot {skipModalItem.slotLabel} (
                  {skipModalItem.slotTime} WIB)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSkipModalItem(null)}
                aria-label="Tutup dialog pengajuan skip"
                className="w-8 h-8 rounded-full text-slate-500 hover:text-slate-800 hover:bg-slate-100 inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-2">
              <label htmlFor="skip-reason-input" className="block text-xs font-semibold text-slate-800">
                Alasan Skip (Opsional)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_SKIP_REASONS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setSkipReason(preset)}
                    className={`px-3 py-1.5 rounded-full border text-[11px] font-semibold transition-colors duration-150 cursor-pointer ${
                      skipReason === preset
                        ? 'border-brand-orange bg-orange-50 text-brand-orange'
                        : 'border-slate-200 bg-canvas text-slate-700 hover:bg-slate-200/70'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <input
                id="skip-reason-input"
                type="text"
                value={skipReason}
                onChange={(e) => setSkipReason(e.target.value)}
                placeholder="Tulis alasan singkat jika diperlukan..."
                className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-canvas focus:bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500"
              />
            </div>

            <p className="text-xs text-slate-600 leading-relaxed bg-canvas border border-slate-200 rounded-xl p-3">
              Status jadwal akan menjadi <strong>Skip Menunggu</strong>. Anda akan memperoleh{' '}
              <strong>+1 Kredit Porsi</strong> setelah pengajuan disetujui oleh mitra katering.
            </p>

            <div className="space-y-2 pt-1">
              <button
                type="submit"
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-brand-orange hover:bg-brand-orange-dark text-white text-sm font-bold transition-colors duration-150 cursor-pointer"
              >
                Kirim Pengajuan Skip
              </button>
              <button
                type="button"
                onClick={() => setSkipModalItem(null)}
                className="w-full min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors duration-150 cursor-pointer"
              >
                Batal
              </button>
            </div>
          </form>
        )}
      </dialog>
    </div>
  );
}

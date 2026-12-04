import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Lock,
  SkipForward,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDateIndo } from '../../data/mockData';

const QUICK_SKIP_REASONS = [
  'Ada kuliah / praktikum sampai sore',
  'Acara kepanitiaan kampus',
  'Sedang pulang ke rumah',
];

function ScheduleStatusBadge({ status }) {
  switch (status) {
    case 'Terkirim':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] font-semibold">
          <Truck className="w-3 h-3" aria-hidden="true" />
          Terkirim
        </span>
      );
    case 'Skip Menunggu':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-amber-950 text-[11px] font-semibold">
          <Clock className="w-3 h-3" aria-hidden="true" />
          Skip Menunggu
        </span>
      );
    case 'Skip Disetujui':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] font-semibold">
          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
          Skip Disetujui
        </span>
      );
    case 'Skip Ditolak':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-900 text-[11px] font-semibold">
          <XCircle className="w-3 h-3" aria-hidden="true" />
          Skip Ditolak
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-800 text-[11px] font-medium">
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

  const [dateFilter, setDateFilter] = useState('all'); // 'all' | 'today' | 'tomorrow' | 'upcoming'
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

  const groupedByDate = useMemo(() => {
    const filtered = studentSchedule.filter((item) => {
      if (dateFilter === 'today') return item.date === simulatedToday;
      if (dateFilter === 'tomorrow') return item.date === simulatedTomorrow;
      if (dateFilter === 'upcoming') return item.date > simulatedTomorrow;
      return true;
    });

    const groups = [];
    const map = new Map();
    filtered.forEach((item) => {
      if (!map.has(item.date)) {
        const entry = { date: item.date, items: [] };
        map.set(item.date, entry);
        groups.push(entry);
      }
      map.get(item.date).items.push(item);
    });
    return groups;
  }, [dateFilter, simulatedToday, simulatedTomorrow, studentSchedule]);

  if (!activeStudentSubscription) {
    return (
      <div className="flex-1 flex flex-col bg-white">
        <header className="px-4 pt-4 pb-3.5 border-b border-slate-200">
          <h1 className="text-xl font-bold text-slate-900">Jadwal Makan</h1>
          <p className="text-xs text-slate-600 mt-0.5">
            Pantau pengantaran harian dan kelola pengajuan skip porsi
          </p>
        </header>

        <div className="flex-1 px-6 py-16 flex flex-col items-center justify-center text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center">
            <CalendarDays className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="text-base font-bold text-slate-900">Belum Ada Jadwal Aktif</h2>
          <p className="text-xs text-slate-600 leading-relaxed max-w-[260px]">
            Anda belum berlangganan katering pada periode ini. Pilih katering di tab Eksplor untuk
            membentuk jadwal makan otomatis.
          </p>
          <button
            type="button"
            onClick={() => setStudentTab('explore')}
            className="min-h-[44px] mt-1 px-4 py-2.5 rounded-md bg-brand-amber-strong hover:bg-amber-800 text-white text-sm font-semibold transition-colors duration-150 cursor-pointer"
          >
            Eksplor Katering Sekarang
          </button>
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
        text: `Pengajuan skip untuk ${formatDateIndo(skipModalItem.date, {
          includeDay: true,
        })} (${skipModalItem.slotLabel}) berhasil dikirim dan menunggu persetujuan mitra.`,
      });
    } else {
      setFeedbackBanner({
        type: 'error',
        text: res.error,
      });
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-white">
      {/* Header Ringkas: Jatah Skip & Info Cut-Off Aktif */}
      <header className="px-4 pt-4 pb-3.5 border-b border-slate-200 space-y-3 bg-white">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Jadwal Makan</h1>
            <p className="text-xs text-slate-600 mt-0.5">
              {activeStudentSubscription.cateringName} · Varian{' '}
              {activeStudentSubscription.variantName}
            </p>
          </div>
          <span className="shrink-0 px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium tabular-nums">
            Sen, 7 Des · 08:00
          </span>
        </div>

        {/* Ringkasan Kuota Skip & Aturan Cut-Off (tanpa nested card) */}
        <div className="grid grid-cols-2 divide-x divide-slate-200 border border-slate-200 rounded-lg bg-slate-50">
          <div className="px-3 py-2.5">
            <p className="text-[11px] text-slate-600">Sisa Jatah Skip</p>
            <p className="text-sm font-bold text-slate-900 tabular-nums mt-0.5">
              {studentSkipQuota.remaining} dari {studentSkipQuota.max} slot
            </p>
          </div>
          <div className="px-3 py-2.5">
            <p className="text-[11px] text-slate-600">Batas Cut-Off Aktif</p>
            <p className="text-sm font-bold text-slate-900 tabular-nums mt-0.5">
              Maks. H-{cutoffHours} Jam
            </p>
          </div>
        </div>

        {/* Filter Cepat Tanggal */}
        <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label="Filter hari jadwal">
          {[
            { id: 'all', label: 'Semua Hari' },
            { id: 'today', label: 'Hari Ini' },
            { id: 'tomorrow', label: 'Besok' },
            { id: 'upcoming', label: 'Berikutnya' },
          ].map((tab) => {
            const active = dateFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDateFilter(tab.id)}
                aria-pressed={active}
                className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-medium transition-colors duration-150 cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Notifikasi Aksi Skip */}
      {feedbackBanner && (
        <div
          role="status"
          className={`px-4 py-3 border-b flex items-start justify-between gap-2 text-xs ${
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
            className="w-6 h-6 rounded inline-flex items-center justify-center shrink-0 cursor-pointer hover:bg-black/5"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Daftar Agenda Makan Dikelompokkan per Tanggal */}
      {groupedByDate.length === 0 ? (
        <div className="flex-1 px-6 py-12 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-900">Tidak ada jadwal pada filter ini</p>
          <button
            type="button"
            onClick={() => setDateFilter('all')}
            className="min-h-[38px] px-3.5 py-1.5 rounded-md border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            Tampilkan Semua Hari
          </button>
        </div>
      ) : (
        <div className="flex-1">
          {groupedByDate.map((group) => (
            <section key={group.date} aria-label={formatDateIndo(group.date)}>
              <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <h2 className="text-xs font-bold text-slate-800">
                  {formatDateIndo(group.date, { includeDay: true, includeRelative: true })}
                </h2>
                <span className="text-[11px] text-slate-600 tabular-nums">
                  {group.items.length} slot
                </span>
              </div>

              <div className="divide-y divide-slate-200 border-b border-slate-200">
                {group.items.map((item) => {
                  const { canSkip, lockLabel } = item.skipEligibility;

                  return (
                    <div key={item.id} className="px-4 py-3.5 space-y-2 bg-white">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-900">
                            Slot {item.slotLabel}
                          </span>
                          <span className="text-xs text-slate-600 tabular-nums">
                            {item.slotTime} WIB
                          </span>
                        </div>
                        <ScheduleStatusBadge status={item.status} />
                      </div>

                      <p className="text-xs text-slate-700 leading-relaxed">{item.menuText}</p>

                      {item.preferences?.length > 0 && (
                        <p className="text-[11px] text-slate-600">
                          Catatan: <span className="font-medium">{item.preferences.join(', ')}</span>
                        </p>
                      )}

                      {/* Baris Aksi / Keterangan Status */}
                      <div className="pt-1 flex items-center justify-between gap-2">
                        {item.status === 'Terjadwal' && canSkip && (
                          <>
                            <span className="text-[11px] text-slate-600">
                              Memenuhi syarat batas H-{cutoffHours} jam
                            </span>
                            <button
                              type="button"
                              onClick={() => openSkipDialog(item)}
                              className="min-h-[36px] px-3 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-900 inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer"
                            >
                              <SkipForward className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                              Ajukan Skip
                            </button>
                          </>
                        )}

                        {item.status === 'Terjadwal' && !canSkip && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-800">
                            <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            {lockLabel}
                          </span>
                        )}

                        {item.status === 'Skip Menunggu' && (
                          <p className="text-xs text-amber-900 leading-relaxed">
                            Alasan: &ldquo;{item.skipReason}&rdquo; · Menunggu konfirmasi mitra
                          </p>
                        )}

                        {item.status === 'Skip Disetujui' && (
                          <p className="text-xs font-medium text-emerald-800">
                            Disetujui mitra · +1 Kredit Porsi (Slot {item.slotLabel}) tersimpan
                          </p>
                        )}

                        {item.status === 'Skip Ditolak' && (
                          <p className="text-xs text-rose-800">
                            Pengajuan ditolak mitra · Jatah skip dikembalikan &amp; makanan tetap diantar
                          </p>
                        )}

                        {item.status === 'Terkirim' && (
                          <p className="text-xs font-medium text-emerald-800">
                            Makanan telah tiba di lokasi pengantaran kos Anda
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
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
        className="m-auto w-[calc(100%-32px)] max-w-[360px] rounded-xl bg-white text-slate-900 p-0 border border-slate-200 shadow-xl backdrop:bg-slate-950/55"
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
                className="w-8 h-8 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-100 inline-flex items-center justify-center cursor-pointer"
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
                    className={`px-2.5 py-1 rounded-full border text-[11px] font-medium transition-colors duration-150 cursor-pointer ${
                      skipReason === preset
                        ? 'border-brand-amber-strong bg-amber-50 text-amber-950 font-semibold'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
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
                className="w-full min-h-[40px] rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500"
              />
            </div>

            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 border border-slate-200 rounded-lg p-3">
              Status jadwal akan menjadi <strong>Skip Menunggu</strong>. Anda akan memperoleh{' '}
              <strong>+1 Kredit Porsi</strong> setelah pengajuan disetujui oleh mitra katering.
            </p>

            <div className="space-y-2 pt-1">
              <button
                type="submit"
                className="w-full min-h-[44px] px-4 py-2.5 rounded-md bg-brand-amber-strong hover:bg-amber-800 text-white text-sm font-semibold transition-colors duration-150 cursor-pointer"
              >
                Kirim Pengajuan Skip
              </button>
              <button
                type="button"
                onClick={() => setSkipModalItem(null)}
                className="w-full min-h-[40px] px-4 py-2 rounded-md text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors duration-150 cursor-pointer"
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

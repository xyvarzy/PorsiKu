import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MANAGED_CATERING_ID, formatDateIndo, formatRupiah } from '../../data/mockData';

export default function OrdersPage({ initialSubTab = 'skip' }) {
  const {
    managedSkipRequests,
    pendingSkipRequests,
    getCateringActiveCustomers,
    approveSkipRequest,
    rejectSkipRequest,
    setCateringTab,
  } = useApp();

  const [subTab, setSubTab] = useState(initialSubTab); // 'skip' | 'customers'
  const [customerQuery, setCustomerQuery] = useState('');
  const [confirmAction, setConfirmAction] = useState(null); // { type: 'approve' | 'reject', item }
  const [actionToast, setActionToast] = useState(null);

  const confirmDialogRef = useRef(null);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    const dialog = confirmDialogRef.current;
    if (!dialog) return;
    if (confirmAction && !dialog.open) {
      dialog.showModal();
    } else if (!confirmAction && dialog.open) {
      dialog.close();
    }
  }, [confirmAction]);

  const activeCustomers = useMemo(
    () => getCateringActiveCustomers(MANAGED_CATERING_ID),
    [getCateringActiveCustomers]
  );

  const filteredCustomers = useMemo(() => {
    const q = customerQuery.trim().toLowerCase();
    if (!q) return activeCustomers;
    return activeCustomers.filter(
      (c) =>
        c.customerName.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q) ||
        c.variantName.toLowerCase().includes(q)
    );
  }, [activeCustomers, customerQuery]);

  const executeConfirmedSkipAction = () => {
    if (!confirmAction) return;
    const { type, item } = confirmAction;

    if (type === 'approve') {
      const res = approveSkipRequest(item.id);
      if (res.ok) {
        setActionToast({
          tone: 'success',
          text: `Skip ${item.customerName} (${formatDateIndo(item.date, {
            includeDay: false,
          })} · ${item.slotLabel}) disetujui. Porsi masak berkurang 1 & mahasiswa menerima +1 Kredit Porsi.`,
        });
      }
    } else {
      const res = rejectSkipRequest(item.id);
      if (res.ok) {
        setActionToast({
          tone: 'neutral',
          text: `Pengajuan skip ${item.customerName} ditolak. Porsi masak tetap utuh & kuota skip mahasiswa dikembalikan.`,
        });
      }
    }

    setConfirmAction(null);
  };

  return (
    <div className="flex-1 flex flex-col bg-canvas pb-6">
      {/* Header Navy Gelap + Sub-Tab */}
      <header className="px-4 pt-4 pb-3.5 bg-console-navy text-white space-y-3">
        <div>
          <h1 className="text-xl font-bold text-white">Pesanan &amp; Pelanggan</h1>
          <p className="text-xs text-sky-100 mt-0.5">
            Konfirmasi pengajuan skip mahasiswa &amp; daftar pelanggan aktif
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Kategori pesanan katering"
          className="grid grid-cols-2 gap-1.5 bg-console-navy-dark p-1 rounded-xl"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'skip'}
            onClick={() => setSubTab('skip')}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer ${
              subTab === 'skip' ? 'bg-white text-slate-900 shadow-xs' : 'text-sky-100 hover:text-white'
            }`}
          >
            Permintaan Skip
            {pendingSkipRequests.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-brand-orange text-white text-[10px] font-bold tabular-nums">
                {pendingSkipRequests.length}
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'customers'}
            onClick={() => setSubTab('customers')}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer tabular-nums ${
              subTab === 'customers' ? 'bg-white text-slate-900 shadow-xs' : 'text-sky-100 hover:text-white'
            }`}
          >
            Pelanggan Aktif ({activeCustomers.length})
          </button>
        </div>
      </header>

      {/* Banner Umpan Balik Aksi */}
      {actionToast && subTab === 'skip' && (
        <div className="px-3.5 pt-3">
          <div
            role="status"
            className={`rounded-2xl p-3.5 border flex items-start justify-between gap-2 text-xs ${
              actionToast.tone === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-white border-slate-200 text-slate-800'
            }`}
          >
            <div className="space-y-1">
              <p className="leading-relaxed font-medium">{actionToast.text}</p>
              <button
                type="button"
                onClick={() => setCateringTab('production')}
                className="font-bold text-console-navy underline underline-offset-2 cursor-pointer"
              >
                Cek Dampak di Tab Produksi →
              </button>
            </div>
            <button
              type="button"
              onClick={() => setActionToast(null)}
              aria-label="Tutup pesan status"
              className="w-6 h-6 rounded-full inline-flex items-center justify-center shrink-0 cursor-pointer hover:bg-black/5"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* SUB-TAB 1: PERMINTAAN SKIP (1-Second Scannable Cards) */}
      {subTab === 'skip' ? (
        <div className="px-3.5 pt-3.5 space-y-3">
          {managedSkipRequests.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center space-y-2 shadow-xs">
              <p className="text-sm font-bold text-slate-900">Belum Ada Permintaan Skip</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Seluruh jadwal makan pelanggan berjalan normal tanpa pengajuan skip.
              </p>
            </div>
          ) : (
            managedSkipRequests.map((req) => {
              const isPending = req.status === 'Skip Menunggu';
              const isApproved = req.status === 'Skip Disetujui';

              return (
                <article
                  key={req.id}
                  className={`bg-white rounded-2xl p-4 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border space-y-3 ${
                    isPending ? 'border-amber-300' : 'border-slate-200/70'
                  }`}
                >
                  {/* Baris Utama: Nama Tebal + Status Badge */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-base font-bold text-slate-900 leading-tight">
                          {req.customerName}
                        </h2>
                        {req.isCurrentStudent && (
                          <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-950 text-[10px] font-bold">
                            Akun Demo
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-console-navy mt-1 tabular-nums">
                        {formatDateIndo(req.date, { includeDay: true, includeRelative: true })} ·
                        Slot {req.slotLabel} ({req.slotTime} WIB)
                      </p>
                    </div>

                    {isPending ? (
                      <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-950 text-[11px] font-bold">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        Menunggu
                      </span>
                    ) : isApproved ? (
                      <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
                        <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                        Disetujui
                      </span>
                    ) : (
                      <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-800 text-[11px] font-bold">
                        <XCircle className="w-3 h-3" aria-hidden="true" />
                        Ditolak
                      </span>
                    )}
                  </div>

                  {/* Detail Alasan & Alamat */}
                  <div className="rounded-xl bg-canvas p-3 space-y-1.5 text-xs">
                    <p className="text-slate-700">
                      Paket {req.periodLabel} · Varian{' '}
                      <strong className="text-slate-900">{req.variantName}</strong>
                    </p>
                    <p className="font-semibold text-slate-900">
                      &ldquo;{req.skipReason}&rdquo;
                    </p>
                    <p className="text-slate-600 flex items-start gap-1.5 pt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" aria-hidden="true" />
                      <span className="font-medium text-slate-700">{req.address}</span>
                    </p>
                  </div>

                  {isPending ? (
                    <div className="grid grid-cols-2 gap-2.5 pt-0.5">
                      <button
                        type="button"
                        onClick={() => setConfirmAction({ type: 'approve', item: req })}
                        className="min-h-[42px] px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer"
                      >
                        <Check className="w-4 h-4" aria-hidden="true" />
                        Setujui
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmAction({ type: 'reject', item: req })}
                        className="min-h-[42px] px-3 py-2 rounded-xl border-2 border-rose-200 bg-rose-50/60 hover:bg-rose-100 text-rose-800 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                        Tolak
                      </button>
                    </div>
                  ) : (
                    <p className="text-[11px] font-medium text-slate-500">
                      {isApproved
                        ? 'Porsi masak slot ini dikurangi 1 & mahasiswa mendapat +1 Kredit Porsi.'
                        : 'Porsi masak tetap utuh & kuota skip mahasiswa dikembalikan.'}
                    </p>
                  )}
                </article>
              );
            })
          )}
        </div>
      ) : (
        /* SUB-TAB 2: PELANGGAN AKTIF */
        <div className="px-3.5 pt-3.5 space-y-3">
          <div className="relative">
            <label htmlFor="search-active-customers" className="sr-only">
              Cari nama pelanggan atau kos
            </label>
            <Search
              className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="search-active-customers"
              type="search"
              value={customerQuery}
              onChange={(e) => setCustomerQuery(e.target.value)}
              placeholder="Cari nama mahasiswa atau alamat kos..."
              className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-full border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-500 shadow-xs"
            />
          </div>

          {filteredCustomers.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center space-y-2 shadow-xs">
              <p className="text-sm font-bold text-slate-900">Pelanggan tidak ditemukan</p>
              <button
                type="button"
                onClick={() => setCustomerQuery('')}
                className="min-h-[38px] px-4 py-1.5 rounded-xl bg-console-navy text-white text-xs font-bold cursor-pointer"
              >
                Tampilkan Semua Pelanggan
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredCustomers.map((cust) => (
                <article
                  key={cust.id}
                  className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border border-slate-200/70 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-base font-bold text-slate-900 leading-tight">
                          {cust.customerName}
                        </h2>
                        {cust.isCurrentStudent && (
                          <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-950 text-[10px] font-bold">
                            Baru Terdaftar
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-semibold text-slate-600 mt-1 capitalize">
                        {cust.periodLabel} · {cust.variantName} · Slot {cust.slotIds.join(', ')}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold">
                        {cust.paymentStatus}
                      </span>
                      <p className="text-xs font-bold text-slate-900 tabular-nums mt-1">
                        {formatRupiah(cust.totalPaid)}
                      </p>
                    </div>
                  </div>

                  {cust.preferences.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {cust.preferences.map((pref) => (
                        <span
                          key={pref}
                          className="px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-950 text-[11px] font-bold"
                        >
                          {pref}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-100 flex items-start gap-2 text-xs">
                    <MapPin
                      className="w-3.5 h-3.5 text-console-navy shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-bold text-slate-900">{cust.address}</p>
                      <p className="text-slate-500 mt-0.5">Titip: {cust.dropoffNote}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal Konfirmasi Ringkas Setujui / Tolak Skip */}
      <dialog
        ref={confirmDialogRef}
        onCancel={(e) => {
          e.preventDefault();
          setConfirmAction(null);
        }}
        onClick={(e) => {
          if (e.target === confirmDialogRef.current) setConfirmAction(null);
        }}
        aria-labelledby="confirm-skip-action-title"
        className="m-auto w-[calc(100%-32px)] max-w-[360px] rounded-2xl bg-white text-slate-900 p-0 border border-slate-200 shadow-2xl backdrop:bg-slate-950/60"
      >
        {confirmAction && (
          <div className="p-5 space-y-4">
            <h2 id="confirm-skip-action-title" className="text-base font-bold text-slate-900">
              {confirmAction.type === 'approve'
                ? 'Setujui Permintaan Skip?'
                : 'Tolak Permintaan Skip?'}
            </h2>

            <div className="text-xs text-slate-700 space-y-1.5 leading-relaxed">
              <p>
                Mahasiswa: <strong className="text-slate-900">{confirmAction.item.customerName}</strong>
              </p>
              <p className="tabular-nums">
                Jadwal: <strong className="text-slate-900">{formatDateIndo(confirmAction.item.date)}</strong> · Slot{' '}
                <strong className="text-slate-900">{confirmAction.item.slotLabel}</strong>
              </p>
              <p className="p-3 rounded-xl bg-canvas border border-slate-200 text-slate-700 mt-2">
                {confirmAction.type === 'approve'
                  ? 'Angka produksi masak slot tersebut akan langsung berkurang 1 porsi, nama mahasiswa dihapus dari Daftar Antar slot ini, dan mahasiswa mendapat +1 Kredit Porsi.'
                  : 'Angka produksi masak tetap utuh dan kuota pengajuan skip mahasiswa dikembalikan.'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={executeConfirmedSkipAction}
                className={`min-h-[42px] px-3 py-2 rounded-xl text-white text-xs font-bold cursor-pointer ${
                  confirmAction.type === 'approve'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {confirmAction.type === 'approve' ? 'Ya, Setujui' : 'Ya, Tolak'}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}

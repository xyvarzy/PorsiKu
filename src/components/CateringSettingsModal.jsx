import React, { useEffect, useRef } from 'react';
import { Clock, Crown, QrCode, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PRO_PLAN_PRICE, formatRupiah } from '../data/mockData';

export default function CateringSettingsModal({ isOpen, onClose, onRequestProQris }) {
  const {
    managedCatering,
    cateringDashboardStats,
    updateCutoffHours,
    setCateringPlan,
  } = useApp();

  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const { cutoffHours, isPro } = cateringDashboardStats;

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-labelledby="catering-settings-title"
      className="m-auto w-[calc(100%-32px)] max-w-[360px] rounded-2xl bg-white text-slate-900 p-0 border border-slate-200 shadow-2xl backdrop:bg-slate-950/60"
    >
      <div className="p-5 space-y-5">
        <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 id="catering-settings-title" className="text-base font-bold text-slate-900">
              Pengaturan Katering
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">{managedCatering.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan katering"
            className="w-8 h-8 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-100 inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* 1. Pengaturan Cut-Off Skip (BR-04) */}
        <section className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
            <Clock className="w-4 h-4 text-console-navy" aria-hidden="true" />
            <h3>Batas Cut-Off Pengajuan Skip</h3>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Menentukan batas waktu paling lambat bagi mahasiswa untuk mengajukan skip sebelum jam
            pengantaran.
          </p>

          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Pilih batas cut-off">
            {[
              { hours: 12, label: 'H-12 Jam', desc: 'Fleksibel (Default)' },
              { hours: 24, label: 'H-24 Jam', desc: 'Ketat (1 hari penuh)' },
            ].map((opt) => {
              const selected = cutoffHours === opt.hours;
              return (
                <button
                  key={opt.hours}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => updateCutoffHours(opt.hours)}
                  className={`min-h-[56px] p-2.5 rounded-xl border text-left transition-colors duration-150 cursor-pointer ${
                    selected
                      ? 'border-console-navy bg-console-navy text-white'
                      : 'border-slate-200 bg-canvas text-slate-800 hover:bg-slate-200/60'
                  }`}
                >
                  <span className="block text-sm font-bold tabular-nums">{opt.label}</span>
                  <span
                    className={`block text-[11px] mt-0.5 ${
                      selected ? 'text-sky-100' : 'text-slate-600'
                    }`}
                  >
                    {opt.desc}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="text-[11px] text-slate-600 leading-relaxed bg-slate-50 border border-slate-200 rounded-md p-2.5">
            Pada simulasi Senin 08:00 WIB, mode <strong>H-24 Jam</strong> akan langsung mengunci
            tombol skip pada slot Besok Pagi (07:00 WIB).
          </p>
        </section>

        {/* 2. Switch Cepat Free / Pro (BR-06) */}
        <section className="space-y-2.5 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
            <Crown className="w-4 h-4 text-amber-700" aria-hidden="true" />
            <h3>Status Paket SaaS (Mode Demo)</h3>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Switch cepat untuk kemudahan presentasi antara akun Free (maks. 15 pelanggan) dan Pro.
          </p>

          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Pilih paket akun mitra">
            <button
              type="button"
              aria-pressed={!isPro}
              onClick={() => setCateringPlan('free')}
              className={`min-h-[54px] p-2.5 rounded-xl border text-left transition-colors duration-150 cursor-pointer ${
                !isPro
                  ? 'border-console-navy bg-console-navy text-white'
                  : 'border-slate-200 bg-canvas text-slate-800 hover:bg-slate-200/60'
              }`}
            >
              <span className="block text-xs font-bold">Paket Free</span>
              <span className={`block text-[11px] mt-0.5 ${!isPro ? 'text-sky-100' : 'text-slate-600'}`}>
                Maks. 15 pelanggan
              </span>
            </button>

            <button
              type="button"
              aria-pressed={isPro}
              onClick={() => setCateringPlan('pro')}
              className={`min-h-[54px] p-2.5 rounded-xl border text-left transition-colors duration-150 cursor-pointer ${
                isPro
                  ? 'border-brand-orange bg-orange-50 text-orange-950'
                  : 'border-slate-200 bg-canvas text-slate-800 hover:bg-slate-200/60'
              }`}
            >
              <span className="block text-xs font-bold">Paket Pro</span>
              <span className={`block text-[11px] mt-0.5 ${isPro ? 'text-amber-900' : 'text-slate-600'}`}>
                Produksi &amp; kuota penuh
              </span>
            </button>
          </div>

          {!isPro && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onRequestProQris();
              }}
              className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-orange-300 bg-orange-50 hover:bg-orange-100 text-brand-orange text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
              Upgrade Pro via QRIS Simulasi ({formatRupiah(PRO_PLAN_PRICE)}/bln)
            </button>
          )}
        </section>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-console-navy hover:bg-console-navy-dark text-white text-sm font-bold transition-colors duration-150 cursor-pointer"
        >
          Selesai
        </button>
      </div>
    </dialog>
  );
}

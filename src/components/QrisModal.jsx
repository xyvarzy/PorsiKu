import React, { useEffect, useRef } from 'react';
import { CheckCircle2, ShieldCheck, X } from 'lucide-react';
import { formatRupiah } from '../data/mockData';

// Pola matriks deterministik 15x15 untuk SVG QRIS Simulasi (bukan QR pembayaran asli)
const QR_MATRIX = [
  [1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 0, 1],
  [1, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1],
  [1, 0, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1],
  [0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
  [1, 0, 1, 1, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0, 1],
  [0, 1, 0, 1, 1, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0],
  [1, 1, 0, 0, 1, 1, 0, 0, 0, 1, 1, 0, 0, 1, 1],
  [0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0],
  [1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0],
  [1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0, 1],
  [1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1],
  [1, 0, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 0, 1, 0],
  [1, 1, 1, 1, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1, 1],
];

function SimulatedQrSvg() {
  const cellSize = 10;
  const padding = 12;
  const size = QR_MATRIX.length * cellSize + padding * 2;

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label="Kode QRIS Simulasi Bukan QR Asli"
      className="w-44 h-44 mx-auto bg-white border border-slate-200 rounded-lg p-1"
    >
      <rect width={size} height={size} fill="#ffffff" />
      {QR_MATRIX.map((row, rIdx) =>
        row.map((cell, cIdx) => {
          if (!cell) return null;
          return (
            <rect
              key={`${rIdx}-${cIdx}`}
              x={padding + cIdx * cellSize}
              y={padding + rIdx * cellSize}
              width={cellSize - 1.2}
              height={cellSize - 1.2}
              rx="1.5"
              fill="#0f172a"
            />
          );
        })
      )}
      {/* Badge tengah penanda simulasi */}
      <rect
        x={size / 2 - 24}
        y={size / 2 - 11}
        width="48"
        height="22"
        rx="4"
        fill="#ea580c"
      />
      <text
        x={size / 2}
        y={size / 2 + 4}
        textAnchor="middle"
        fill="#ffffff"
        fontSize="10"
        fontWeight="700"
        fontFamily="Inter, sans-serif"
      >
        QRIS
      </text>
    </svg>
  );
}

export default function QrisModal({
  isOpen,
  onClose,
  onConfirmPayment,
  merchantName = 'PorsiKu Escrow',
  subtitle = 'Pembayaran Langganan Katering',
  amount = 0,
  escrowNote = 'Dana ditahan aman dan dicairkan berkala ke mitra setelah pesanan terkirim.',
  confirmLabel = 'Simulasikan Bayar Berhasil',
  accentVariant = 'student', // 'student' | 'catering'
}) {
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

  const btnClass =
    accentVariant === 'catering'
      ? 'bg-console-navy hover:bg-console-navy-dark text-white'
      : 'bg-brand-orange hover:bg-brand-orange-dark text-white';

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
      aria-labelledby="qris-modal-title"
      className="m-auto w-[calc(100%-32px)] max-w-[360px] rounded-2xl bg-white text-slate-900 p-0 border border-slate-200 shadow-2xl backdrop:bg-slate-950/60"
    >
      <div className="p-5 space-y-4">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h2 id="qris-modal-title" className="text-base font-bold text-slate-900">
              Pembayaran QRIS
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela pembayaran QRIS"
            className="w-8 h-8 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-100 inline-flex items-center justify-center transition-colors duration-150 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="text-center space-y-2.5">
          <div className="inline-block px-2.5 py-1 rounded-sm bg-amber-100 text-amber-950 border border-amber-300 text-[11px] font-semibold tracking-wide">
            QRIS SIMULASI — BUKAN QR ASLI
          </div>

          <SimulatedQrSvg />

          <div className="pt-1">
            <p className="text-xs text-slate-600">{merchantName}</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-0.5 font-display">
              {formatRupiah(amount)}
            </p>
          </div>
        </div>

        <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 flex items-start gap-2.5 text-left">
          <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-xs text-slate-700 leading-relaxed">{escrowNote}</p>
        </div>

        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={onConfirmPayment}
            className={`w-full min-h-[44px] px-4 py-2.5 rounded-md font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer ${btnClass}`}
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            {confirmLabel}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[40px] px-4 py-2 rounded-md font-medium text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors duration-150 cursor-pointer"
          >
            Batalkan
          </button>
        </div>
      </div>
    </dialog>
  );
}

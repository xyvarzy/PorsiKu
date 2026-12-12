import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Plus,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  DEFAULT_MENU_IMAGE,
  formatRupiah,
  getCateringPriceRange,
  getVariantImageMeta,
} from '../../data/mockData';

export default function PackagesPage() {
  const {
    managedCatering,
    updateCateringSlot,
    toggleCateringSlot,
    saveCateringVariant,
    toggleCateringVariant,
    setActiveRole,
    setStudentTab,
  } = useApp();

  const [banner, setBanner] = useState(null);

  // Modal edit slot
  const [editingSlot, setEditingSlot] = useState(null);
  const [slotPriceInput, setSlotPriceInput] = useState('');
  const [slotTimeInput, setSlotTimeInput] = useState('');
  const slotDialogRef = useRef(null);

  // Modal tambah / edit varian paket
  const [editingVariant, setEditingVariant] = useState(null);
  const [variantError, setVariantError] = useState('');
  const variantDialogRef = useRef(null);

  useEffect(() => {
    const dialog = slotDialogRef.current;
    if (!dialog) return;
    if (editingSlot && !dialog.open) dialog.showModal();
    else if (!editingSlot && dialog.open) dialog.close();
  }, [editingSlot]);

  useEffect(() => {
    const dialog = variantDialogRef.current;
    if (!dialog) return;
    if (editingVariant && !dialog.open) dialog.showModal();
    else if (!editingVariant && dialog.open) dialog.close();
  }, [editingVariant]);

  const priceRange = getCateringPriceRange(managedCatering);

  const handleOpenSlotEdit = (slot) => {
    setSlotPriceInput(String(slot.price));
    setSlotTimeInput(slot.time);
    setEditingSlot(slot);
  };

  const handleSaveSlot = (e) => {
    e.preventDefault();
    if (!editingSlot) return;
    const numericPrice = Number(slotPriceInput);
    if (!numericPrice || numericPrice < 5000) {
      setBanner({ tone: 'error', text: 'Harga dasar minimal Rp5.000 per porsi.' });
      return;
    }

    updateCateringSlot(managedCatering.id, editingSlot.id, {
      price: numericPrice,
      time: slotTimeInput || editingSlot.time,
    });
    setEditingSlot(null);
    setBanner({
      tone: 'success',
      text: `Harga Slot ${editingSlot.label} diperbarui menjadi ${formatRupiah(
        numericPrice
      )}/porsi dan langsung tersinkron ke Eksplor Mahasiswa.`,
    });
  };

  const handleToggleSlot = (slot) => {
    const res = toggleCateringSlot(managedCatering.id, slot.id);
    if (!res.ok) {
      setBanner({ tone: 'error', text: res.error });
      return;
    }
    setBanner({
      tone: 'success',
      text: `Slot ${slot.label} berhasil ${slot.active ? 'dinonaktifkan' : 'diaktifkan'}.`,
    });
  };

  const openAddVariantModal = () => {
    setVariantError('');
    setEditingVariant({
      id: null,
      name: '',
      priceDelta: '0',
      description: '',
      sampleMenu: [
        { day: 'Senin', menu: '' },
        { day: 'Selasa', menu: '' },
        { day: 'Rabu', menu: '' },
        { day: 'Kamis', menu: '' },
        { day: 'Jumat', menu: '' },
      ],
    });
  };

  const openEditVariantModal = (variant) => {
    setVariantError('');
    setEditingVariant({
      id: variant.id,
      name: variant.name,
      priceDelta: String(variant.priceDelta),
      description: variant.description,
      sampleMenu: variant.sampleMenu.map((m) => ({ ...m })),
    });
  };

  const handleSaveVariant = (e) => {
    e.preventDefault();
    if (!editingVariant) return;
    if (!editingVariant.name.trim()) {
      setVariantError('Nama varian paket wajib diisi.');
      return;
    }

    const filledMenu = editingVariant.sampleMenu
      .map((row) => ({ day: row.day, menu: row.menu.trim() }))
      .filter((row) => row.menu.length > 0);

    const res = saveCateringVariant(managedCatering.id, {
      id: editingVariant.id,
      name: editingVariant.name,
      priceDelta: Number(editingVariant.priceDelta) || 0,
      description: editingVariant.description,
      sampleMenu: filledMenu.length === 5 ? filledMenu : undefined,
    });

    if (!res.ok) {
      setVariantError(res.error);
      return;
    }

    const savedName = editingVariant.name.trim();
    setEditingVariant(null);
    setBanner({
      tone: 'success',
      text: `Varian paket "${savedName}" berhasil disimpan dan langsung terlihat di Eksplor Mahasiswa.`,
    });
  };

  const handleToggleVariant = (variant) => {
    const res = toggleCateringVariant(managedCatering.id, variant.id);
    if (!res.ok) {
      setBanner({ tone: 'error', text: res.error });
      return;
    }
    setBanner({
      tone: 'success',
      text: `Varian "${variant.name}" berhasil ${
        variant.active === false ? 'diaktifkan' : 'dinonaktifkan'
      }.`,
    });
  };

  return (
    <div className="flex-1 flex flex-col bg-canvas pb-6">
      {/* Header Navy Gelap */}
      <header className="px-4 pt-4 pb-3.5 bg-console-navy text-white space-y-2.5">
        <div>
          <h1 className="text-xl font-bold text-white">Paket &amp; Slot Menu</h1>
          <p className="text-xs text-sky-100 mt-0.5">
            Atur ketersediaan jam antar dan harga paket {managedCatering.name}
          </p>
        </div>

        <div className="pt-2 flex items-center justify-between gap-2 text-xs border-t border-white/15">
          <span className="text-sky-100 tabular-nums">
            Tampil di Eksplor: <strong className="text-white">{priceRange.label}</strong>
          </span>
          <button
            type="button"
            onClick={() => {
              setActiveRole('student');
              setStudentTab('explore');
            }}
            className="text-amber-300 hover:text-amber-200 font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
          >
            Lihat di Mahasiswa
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Banner Umpan Balik */}
      {banner && (
        <div className="px-3.5 pt-3">
          <div
            role="status"
            className={`rounded-2xl p-3 border flex items-start justify-between gap-2 text-xs ${
              banner.tone === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            <div className="flex items-start gap-2">
              {banner.tone === 'success' ? (
                <CheckCircle2
                  className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <p className="leading-relaxed">{banner.text}</p>
            </div>
            <button
              type="button"
              onClick={() => setBanner(null)}
              aria-label="Tutup pemberitahuan"
              className="w-6 h-6 rounded-full inline-flex items-center justify-center shrink-0 cursor-pointer hover:bg-black/5"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <div className="px-3.5 pt-3.5 space-y-4">
        {/* 1. Pengaturan Slot Waktu Makan */}
        <section className="space-y-2.5">
          <div className="px-0.5">
            <h2 className="text-sm font-bold text-slate-900">Slot Pengantaran Harian</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Harga dasar per porsi sebelum penyesuaian varian paket
            </p>
          </div>

          <div className="space-y-2.5">
            {managedCatering.slots.map((slot) => (
              <div
                key={slot.id}
                className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border border-slate-200/70 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">Slot {slot.label}</h3>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          slot.active
                            ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                            : 'bg-slate-100 border border-slate-200 text-slate-500'
                        }`}
                      >
                        {slot.active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                      Jam antar {slot.time} WIB
                    </p>
                  </div>
                  <p className="text-base font-bold text-console-navy tabular-nums font-display">
                    {formatRupiah(slot.price)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenSlotEdit(slot)}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-200 bg-canvas hover:bg-slate-200/70 text-xs font-bold text-slate-800 inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-console-navy" aria-hidden="true" />
                    Ubah Harga
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleSlot(slot)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors duration-150 cursor-pointer ${
                      slot.active
                        ? 'border border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                        : 'bg-console-navy hover:bg-console-navy-dark text-white'
                    }`}
                  >
                    {slot.active ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Varian Paket Menu */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Varian Paket Menu</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Selisih harga dihitung terhadap harga dasar slot
              </p>
            </div>
            <button
              type="button"
              onClick={openAddVariantModal}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-console-navy hover:bg-console-navy-dark text-white text-xs font-bold inline-flex items-center gap-1 transition-colors duration-150 cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Tambah
            </button>
          </div>

          <div className="space-y-2.5">
            {managedCatering.variants.map((variant) => {
              const isActive = variant.active !== false;
              const imgMeta = getVariantImageMeta(managedCatering.id, variant);
              const deltaText =
                variant.priceDelta === 0
                  ? 'Harga standar (Rp0)'
                  : `${formatRupiah(variant.priceDelta, { showPlus: true })}/porsi`;

              return (
                <div
                  key={variant.id}
                  className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border border-slate-200/70 space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={imgMeta.src}
                      alt={imgMeta.alt}
                      onError={(e) => {
                        e.currentTarget.src = DEFAULT_MENU_IMAGE;
                      }}
                      className="w-14 h-14 rounded-xl object-cover shrink-0 bg-slate-100"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-bold text-slate-900">{variant.name}</h3>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isActive
                              ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                              : 'bg-slate-100 border border-slate-200 text-slate-500'
                          }`}
                        >
                          {isActive ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-brand-orange tabular-nums mt-0.5">
                        {deltaText}
                      </p>
                      <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-relaxed">
                        {variant.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => openEditVariantModal(variant)}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-200 bg-canvas hover:bg-slate-200/70 text-xs font-bold text-slate-800 inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-console-navy" aria-hidden="true" />
                      Edit Paket
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleVariant(variant)}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors duration-150 cursor-pointer ${
                        isActive
                          ? 'border border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                          : 'bg-console-navy hover:bg-console-navy-dark text-white'
                      }`}
                    >
                      {isActive ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Modal Edit Harga Slot */}
      <dialog
        ref={slotDialogRef}
        onCancel={(e) => {
          e.preventDefault();
          setEditingSlot(null);
        }}
        onClick={(e) => {
          if (e.target === slotDialogRef.current) setEditingSlot(null);
        }}
        aria-labelledby="edit-slot-title"
        className="m-auto w-[calc(100%-32px)] max-w-[360px] rounded-2xl bg-white text-slate-900 p-0 border border-slate-200 shadow-2xl backdrop:bg-slate-950/60"
      >
        {editingSlot && (
          <form onSubmit={handleSaveSlot} className="p-5 space-y-4">
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 id="edit-slot-title" className="text-base font-bold text-slate-900">
                  Ubah Slot {editingSlot.label}
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">{managedCatering.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingSlot(null)}
                aria-label="Tutup dialog ubah slot"
                className="w-8 h-8 rounded-full text-slate-500 hover:text-slate-800 hover:bg-slate-100 inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label htmlFor="slot-price-field" className="block text-xs font-semibold text-slate-800">
                  Harga Dasar per Porsi (Rp)
                </label>
                <input
                  id="slot-price-field"
                  type="number"
                  min="5000"
                  step="500"
                  value={slotPriceInput}
                  onChange={(e) => setSlotPriceInput(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-canvas focus:bg-white px-3 py-2 text-sm text-slate-900 tabular-nums"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="slot-time-field" className="block text-xs font-semibold text-slate-800">
                  Estimasi Jam Pengantaran (WIB)
                </label>
                <input
                  id="slot-time-field"
                  type="time"
                  value={slotTimeInput}
                  onChange={(e) => setSlotTimeInput(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-canvas focus:bg-white px-3 py-2 text-sm text-slate-900 tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setEditingSlot(null)}
                className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-[42px] px-3 py-2 rounded-xl bg-console-navy hover:bg-console-navy-dark text-white text-xs font-bold cursor-pointer"
              >
                Simpan Slot
              </button>
            </div>
          </form>
        )}
      </dialog>

      {/* Modal Tambah / Edit Varian Paket */}
      <dialog
        ref={variantDialogRef}
        onCancel={(e) => {
          e.preventDefault();
          setEditingVariant(null);
        }}
        onClick={(e) => {
          if (e.target === variantDialogRef.current) setEditingVariant(null);
        }}
        aria-labelledby="edit-variant-title"
        className="m-auto w-[calc(100%-32px)] max-w-[360px] rounded-2xl bg-white text-slate-900 p-0 border border-slate-200 shadow-2xl backdrop:bg-slate-950/60"
      >
        {editingVariant && (
          <form onSubmit={handleSaveVariant} className="p-5 space-y-3.5 max-h-[85dvh] overflow-y-auto">
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 id="edit-variant-title" className="text-base font-bold text-slate-900">
                  {editingVariant.id ? 'Edit Varian Paket' : 'Tambah Varian Paket'}
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Perubahan langsung tampil di halaman Eksplor Mahasiswa
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingVariant(null)}
                aria-label="Tutup dialog varian paket"
                className="w-8 h-8 rounded-full text-slate-500 hover:text-slate-800 hover:bg-slate-100 inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-1">
              <label htmlFor="variant-name-input" className="block text-xs font-semibold text-slate-800">
                Nama Varian Paket
              </label>
              <input
                id="variant-name-input"
                type="text"
                value={editingVariant.name}
                onChange={(e) =>
                  setEditingVariant((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Contoh: Rendah Kalori / Ekstra Sayur"
                className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-canvas focus:bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="variant-delta-input" className="block text-xs font-semibold text-slate-800">
                Selisih Harga terhadap Slot Dasar (Rp)
              </label>
              <input
                id="variant-delta-input"
                type="number"
                step="500"
                value={editingVariant.priceDelta}
                onChange={(e) =>
                  setEditingVariant((prev) => ({ ...prev, priceDelta: e.target.value }))
                }
                className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-canvas focus:bg-white px-3 py-2 text-sm text-slate-900 tabular-nums"
              />
              <p className="text-[11px] text-slate-500">
                Isi 0 untuk standar, negatif (misal -2000) untuk hemat, atau positif (misal 3000)
                untuk porsi ekstra.
              </p>
            </div>

            <div className="space-y-1">
              <label htmlFor="variant-desc-input" className="block text-xs font-semibold text-slate-800">
                Deskripsi Ringkas
              </label>
              <textarea
                id="variant-desc-input"
                rows={2}
                value={editingVariant.description}
                onChange={(e) =>
                  setEditingVariant((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder="Jelaskan komposisi porsi..."
                className="w-full rounded-xl border border-slate-200 bg-canvas focus:bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500"
              />
            </div>

            {variantError && (
              <p role="alert" className="text-xs font-medium text-rose-700 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {variantError}
              </p>
            )}

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setEditingVariant(null)}
                className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-[42px] px-3 py-2 rounded-xl bg-console-navy hover:bg-console-navy-dark text-white text-xs font-bold cursor-pointer"
              >
                Simpan Paket
              </button>
            </div>
          </form>
        )}
      </dialog>
    </div>
  );
}

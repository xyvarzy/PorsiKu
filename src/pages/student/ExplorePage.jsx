import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Utensils,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import QrisModal from '../../components/QrisModal';
import {
  DEFAULT_MENU_IMAGE,
  PERIOD_OPTIONS,
  PREFERENCE_OPTIONS,
  formatDateIndo,
  formatRupiah,
  getCateringDisplayMeta,
  getCateringPriceRange,
  getVariantImageMeta,
} from '../../data/mockData';

const AREA_FILTERS = ['Semua', 'Tembalang', 'Banyumanik'];
const SLOT_FILTERS = [
  { id: 'all', label: 'Semua Slot' },
  { id: 'pagi', label: 'Pagi' },
  { id: 'siang', label: 'Siang' },
  { id: 'malam', label: 'Malam' },
];

function FoodPhoto({ src, alt, className = '' }) {
  return (
    <img
      src={src || DEFAULT_MENU_IMAGE}
      alt={alt}
      loading="lazy"
      onError={(e) => {
        if (e.currentTarget.dataset.fallbackApplied) return;
        e.currentTarget.dataset.fallbackApplied = '1';
        e.currentTarget.src = DEFAULT_MENU_IMAGE;
      }}
      className={className}
    />
  );
}

export default function ExplorePage() {
  const {
    caterings,
    studentProfile,
    activeStudentSubscription,
    studentPortionCredits,
    getCateringById,
    canSubscribeToCatering,
    calculateCheckoutQuote,
    checkoutSubscription,
    setStudentTab,
  } = useApp();

  // Navigasi internal: 'list' | 'detail' | 'checkout'
  const [view, setView] = useState('list');
  const [selectedCateringId, setSelectedCateringId] = useState(null);

  // Filter daftar marketplace
  const [searchQuery, setSearchQuery] = useState('');
  const [areaFilter, setAreaFilter] = useState('Semua');
  const [slotFilter, setSlotFilter] = useState('all');

  // Preview varian di layar Detail Katering
  const [previewVariantId, setPreviewVariantId] = useState(null);

  // State form Checkout
  const [periodId, setPeriodId] = useState('mingguan');
  const [selectedSlotIds, setSelectedSlotIds] = useState([]);
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [selectedPreferences, setSelectedPreferences] = useState([]);
  const [address, setAddress] = useState('');
  const [dropoffNote, setDropoffNote] = useState('');
  const [useCredits, setUseCredits] = useState(true);
  const [formErrors, setFormErrors] = useState({});
  const [isQrisOpen, setIsQrisOpen] = useState(false);

  // Notifikasi sukses setelah pembayaran
  const [checkoutSuccessInfo, setCheckoutSuccessInfo] = useState(null);

  const selectedCatering = useMemo(
    () => (selectedCateringId ? getCateringById(selectedCateringId) : null),
    [getCateringById, selectedCateringId]
  );

  const filteredCaterings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return caterings.filter((cat) => {
      if (areaFilter !== 'Semua' && cat.area !== areaFilter) return false;
      if (slotFilter !== 'all') {
        const hasSlot = cat.slots.some((s) => s.id === slotFilter && s.active);
        if (!hasSlot) return false;
      }
      if (q) {
        const matchName = cat.name.toLowerCase().includes(q);
        const matchArea = cat.area.toLowerCase().includes(q);
        const matchTagline = cat.tagline.toLowerCase().includes(q);
        const matchVariant = cat.variants.some((v) => v.name.toLowerCase().includes(q));
        if (!matchName && !matchArea && !matchTagline && !matchVariant) return false;
      }
      return true;
    });
  }, [areaFilter, caterings, searchQuery, slotFilter]);

  const openDetail = (cateringId) => {
    const target = getCateringById(cateringId);
    if (!target) return;
    const firstActiveVariant =
      target.variants.find((v) => v.active !== false) || target.variants[0];
    setSelectedCateringId(cateringId);
    setPreviewVariantId(firstActiveVariant?.id || null);
    setView('detail');
  };

  const openCheckout = () => {
    if (!selectedCatering) return;
    const check = canSubscribeToCatering(selectedCatering.id);
    if (!check.allowed) return;

    const activeSlots = selectedCatering.slots.filter((s) => s.active);
    const defaultSlots = activeSlots.slice(0, 2).map((s) => s.id);
    const activeVariants = selectedCatering.variants.filter((v) => v.active !== false);
    const initialVariant =
      activeVariants.find((v) => v.id === previewVariantId) || activeVariants[0];

    setPeriodId('mingguan');
    setSelectedSlotIds(defaultSlots);
    setSelectedVariantId(initialVariant?.id || '');
    setSelectedPreferences([]);
    setAddress(studentProfile.savedAddress || '');
    setDropoffNote(studentProfile.savedDropoffNote || '');
    setUseCredits(true);
    setFormErrors({});
    setView('checkout');
  };

  const toggleCheckoutSlot = (slotId) => {
    setSelectedSlotIds((prev) =>
      prev.includes(slotId) ? prev.filter((id) => id !== slotId) : [...prev, slotId]
    );
    setFormErrors((prev) => ({ ...prev, slots: undefined }));
  };

  const togglePreference = (pref) => {
    setSelectedPreferences((prev) =>
      prev.includes(pref) ? prev.filter((p) => p !== pref) : [...prev, pref]
    );
  };

  const quote = useMemo(() => {
    if (!selectedCatering || view !== 'checkout') return null;
    return calculateCheckoutQuote({
      cateringId: selectedCatering.id,
      periodId,
      slotIds: selectedSlotIds,
      variantId: selectedVariantId,
      useCredits,
    });
  }, [
    calculateCheckoutQuote,
    periodId,
    selectedCatering,
    selectedSlotIds,
    selectedVariantId,
    useCredits,
    view,
  ]);

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    const errors = {};
    if (selectedSlotIds.length === 0) {
      errors.slots = 'Pilih minimal 1 slot waktu makan.';
    }
    if (!address.trim()) {
      errors.address = 'Alamat kos wajib diisi agar kurir tidak salah antar.';
    }
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setFormErrors({});
    setIsQrisOpen(true);
  };

  const handleConfirmQrisPayment = () => {
    if (!selectedCatering) return;
    const result = checkoutSubscription({
      cateringId: selectedCatering.id,
      periodId,
      slotIds: selectedSlotIds,
      variantId: selectedVariantId,
      preferences: selectedPreferences,
      address,
      dropoffNote,
      useCredits: Boolean(quote?.maxUsableCredits > 0 && useCredits),
    });

    setIsQrisOpen(false);
    if (!result.ok) {
      setFormErrors({ submit: result.error });
      return;
    }

    setCheckoutSuccessInfo({
      cateringName: result.subscription.cateringName,
      periodLabel: result.subscription.periodLabel,
      totalPaid: result.subscription.totalPaid,
    });
    setView('list');
  };

  // =========================================================
  // VIEW 2: DETAIL MITRA KATERING (HERO IMAGE + FLOATING BACK)
  // =========================================================
  if (view === 'detail' && selectedCatering) {
    const subscribeEligibility = canSubscribeToCatering(selectedCatering.id);
    const priceRange = getCateringPriceRange(selectedCatering);
    const displayMeta = getCateringDisplayMeta(selectedCatering);
    const activeVariants = selectedCatering.variants.filter((v) => v.active !== false);
    const currentPreviewVariant =
      activeVariants.find((v) => v.id === previewVariantId) || activeVariants[0];
    const previewImg = getVariantImageMeta(selectedCatering.id, currentPreviewVariant);

    return (
      <div className="flex-1 flex flex-col bg-canvas">
        {/* Hero Food Image dengan Floating Back Button */}
        <div className="relative h-52 w-full bg-slate-200 shrink-0 overflow-hidden">
          <FoodPhoto
            src={displayMeta.image}
            alt={displayMeta.imageAlt}
            className="w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/60 to-transparent"
          />

          <button
            type="button"
            onClick={() => setView('list')}
            aria-label="Kembali ke daftar katering"
            className="absolute top-3 left-3 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-slate-900 shadow-md inline-flex items-center justify-center transition-colors duration-150 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>

          <div className="absolute bottom-5 left-3.5 right-3.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 text-slate-900 text-xs font-bold shadow-xs tabular-nums">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
              {displayMeta.rating.toFixed(1)}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-slate-950/75 text-white text-[11px] font-semibold">
              {selectedCatering.area}
            </span>
          </div>
        </div>

        {/* Kartu Konten Detail */}
        <div className="flex-1 -mt-3 relative z-10 px-3.5 pb-6 space-y-3">
          {/* Kartu Identitas Mitra */}
          <section className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border border-slate-200/70 space-y-3">
            <div>
              <h1 className="text-xl font-bold text-slate-900">{selectedCatering.name}</h1>
              <p className="text-xs text-slate-600 leading-relaxed mt-1">
                {selectedCatering.tagline}
              </p>
            </div>

            <dl className="pt-2 border-t border-slate-100 space-y-2 text-xs text-slate-700">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-brand-orange shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <dt className="sr-only">Alamat Dapur</dt>
                  <dd>{selectedCatering.address}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CalendarDays
                  className="w-4 h-4 text-slate-500 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <dt className="sr-only">Hari Operasional</dt>
                  <dd>Operasional: {selectedCatering.operationalLabel}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <dt className="sr-only">Aturan Cut-Off Skip</dt>
                  <dd>
                    Batas skip fleksibel{' '}
                    <strong className="font-semibold text-slate-900">
                      H-{selectedCatering.cutoffHours} jam
                    </strong>{' '}
                    sebelum pengantaran
                  </dd>
                </div>
              </div>
            </dl>
          </section>

          {/* Kartu Slot Pengantaran & Harga Dasar */}
          <section className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border border-slate-200/70 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Slot Pengantaran &amp; Harga Dasar</h2>
            <div className="divide-y divide-slate-100">
              {selectedCatering.slots.map((slot) => (
                <div
                  key={slot.id}
                  className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div>
                    <p
                      className={`text-sm font-semibold ${
                        slot.active ? 'text-slate-900' : 'text-slate-400'
                      }`}
                    >
                      Makan {slot.label}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      Estimasi antar pukul {slot.time} WIB
                    </p>
                  </div>
                  {slot.active ? (
                    <span className="text-sm font-bold text-brand-orange tabular-nums">
                      {formatRupiah(slot.price)}/porsi
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[11px] font-medium">
                      Tidak Tersedia
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Kartu Varian Paket & Contoh Menu */}
          <section className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border border-slate-200/70 space-y-3.5">
            <h2 className="text-sm font-bold text-slate-900">Varian Paket &amp; Contoh Menu</h2>

            <div
              className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5"
              role="tablist"
              aria-label="Pilih varian menu"
            >
              {activeVariants.map((variant) => {
                const isSelected = currentPreviewVariant?.id === variant.id;
                const deltaText =
                  variant.priceDelta === 0
                    ? 'Harga standar'
                    : `${formatRupiah(variant.priceDelta, { showPlus: true })}/porsi`;

                return (
                  <button
                    key={variant.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setPreviewVariantId(variant.id)}
                    className={`shrink-0 min-h-[44px] px-3.5 py-2 rounded-xl border text-left transition-colors duration-150 cursor-pointer ${
                      isSelected
                        ? 'border-brand-orange bg-orange-50 text-slate-900'
                        : 'border-slate-200 bg-canvas text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="block text-xs font-bold whitespace-nowrap">{variant.name}</span>
                    <span
                      className={`block text-[11px] tabular-nums whitespace-nowrap ${
                        isSelected ? 'text-brand-orange font-semibold' : 'text-slate-500'
                      }`}
                    >
                      {deltaText}
                    </span>
                  </button>
                );
              })}
            </div>

            {currentPreviewVariant && (
              <div className="space-y-3">
                <figure className="space-y-1.5">
                  <FoodPhoto
                    src={previewImg.src}
                    alt={previewImg.alt}
                    className="w-full h-40 object-cover rounded-xl bg-slate-100"
                  />
                  <figcaption className="text-[11px] text-slate-500">
                    Ilustrasi penyajian varian {currentPreviewVariant.name}
                  </figcaption>
                </figure>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {currentPreviewVariant.description}
                </p>

                <div className="rounded-xl bg-canvas divide-y divide-slate-200/70">
                  {currentPreviewVariant.sampleMenu.map((row) => (
                    <div key={row.day} className="px-3 py-2.5 flex items-start gap-3 text-xs">
                      <span className="w-12 shrink-0 font-bold text-slate-900">{row.day}</span>
                      <span className="text-slate-700 leading-relaxed">{row.menu}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Sticky Bottom CTA Bar (BR-01 & BR-06) */}
        <footer className="sticky bottom-0 z-20 bg-white border-t border-slate-200 px-4 py-3 shadow-[0_-6px_18px_rgba(15,23,42,0.06)] space-y-2.5">
          {!subscribeEligibility.allowed ? (
            <>
              <div
                role="status"
                className="rounded-xl bg-rose-50 border border-rose-200 p-3 flex items-start gap-2.5"
              >
                <Lock className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="text-xs font-medium text-rose-900 leading-relaxed">
                    {subscribeEligibility.message}
                  </p>
                  {subscribeEligibility.code === 'HAS_ACTIVE_SUB' && (
                    <button
                      type="button"
                      onClick={() => setStudentTab('subs')}
                      className="text-xs font-bold text-rose-800 underline underline-offset-2 hover:text-rose-950 cursor-pointer"
                    >
                      Lihat Langganan Aktif Saya
                    </button>
                  )}
                </div>
              </div>
              <button
                type="button"
                disabled
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-200 text-slate-500 font-bold text-sm cursor-not-allowed"
              >
                Langganan Paket Ini
              </button>
            </>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-slate-500">Mulai dari</p>
                <p className="text-sm font-bold text-slate-900 tabular-nums">{priceRange.label}</p>
              </div>
              <button
                type="button"
                onClick={openCheckout}
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-brand-orange hover:bg-brand-orange-dark text-white font-bold text-sm transition-colors duration-150 cursor-pointer shadow-xs"
              >
                Langganan Paket Ini
              </button>
            </div>
          )}
        </footer>
      </div>
    );
  }

  // =========================================================
  // VIEW 3: CHECKOUT & ATUR MENU (SELECTABLE CARDS + STICKY BAR)
  // =========================================================
  if (view === 'checkout' && selectedCatering && quote) {
    const activeVariants = selectedCatering.variants.filter((v) => v.active !== false);
    const displayMeta = getCateringDisplayMeta(selectedCatering);
    const checkoutImg = getVariantImageMeta(selectedCatering.id, quote.variant);
    const otherCreditsCount = studentPortionCredits
      .filter((c) => c.cateringId !== selectedCatering.id)
      .reduce((sum, c) => sum + c.count, 0);

    return (
      <div className="flex-1 flex flex-col bg-canvas">
        {/* Hero Compact dengan Floating Back */}
        <div className="relative h-36 w-full bg-slate-200 shrink-0 overflow-hidden">
          <FoodPhoto
            src={checkoutImg.src || displayMeta.image}
            alt={checkoutImg.alt}
            className="w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/25 to-transparent"
          />

          <button
            type="button"
            onClick={() => setView('detail')}
            aria-label="Kembali ke detail katering"
            className="absolute top-3 left-3 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-slate-900 shadow-md inline-flex items-center justify-center transition-colors duration-150 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>

          <div className="absolute bottom-3 left-4 right-4 text-white">
            <h1 className="text-lg font-bold leading-tight">{selectedCatering.name}</h1>
            <p className="text-xs text-orange-100 mt-0.5">
              Atur paket langganan &amp; jadwal antar kos
            </p>
          </div>
        </div>

        <form onSubmit={handleCheckoutSubmit} noValidate className="flex-1 flex flex-col">
          <div className="flex-1 px-3.5 py-3.5 space-y-3 pb-8">
            {/* 1. Pilih Periode */}
            <section className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border border-slate-200/70 space-y-3">
              <h2 className="text-sm font-bold text-slate-900">1. Pilih Periode Langganan</h2>
              <div className="grid grid-cols-2 gap-2.5">
                {PERIOD_OPTIONS.map((opt) => {
                  const isSelected = periodId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPeriodId(opt.id)}
                      aria-pressed={isSelected}
                      className={`min-h-[68px] p-3 rounded-xl border-2 text-left transition-colors duration-150 cursor-pointer relative ${
                        isSelected
                          ? 'border-brand-orange bg-orange-50/70 text-slate-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-sm font-bold">{opt.label}</span>
                        <span
                          className={`w-4 h-4 rounded-full inline-flex items-center justify-center ${
                            isSelected ? 'bg-brand-orange text-white' : 'border border-slate-300'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3" aria-hidden="true" />}
                        </span>
                      </div>
                      <span className="block text-[11px] text-slate-600 mt-1 tabular-nums">
                        {opt.activeDays} hari aktif · Maks. {opt.maxSkip} skip
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed tabular-nums bg-canvas rounded-xl px-3 py-2">
                Periode aktif:{' '}
                <strong className="font-semibold text-slate-900">
                  {formatDateIndo(quote.startDate, { includeDay: false })} –{' '}
                  {formatDateIndo(quote.endDate, { includeDay: false })}
                </strong>{' '}
                (hari libur mitra otomatis dilewati).
              </p>
            </section>

            {/* 2. Pilih Slot Makan (Interactive Selectable Cards) */}
            <section className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border border-slate-200/70 space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900">2. Slot Makan Harian</h2>
                <span className="text-[11px] text-slate-500">Pilih 1 atau lebih</span>
              </div>

              <div className="space-y-2">
                {selectedCatering.slots.map((slot) => {
                  const checked = selectedSlotIds.includes(slot.id);
                  const adjustedPrice = Math.max(
                    0,
                    slot.price + (quote.variant?.priceDelta || 0)
                  );

                  if (!slot.active) {
                    return (
                      <div
                        key={slot.id}
                        className="px-3.5 py-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between opacity-70"
                      >
                        <span className="text-sm text-slate-500">
                          Makan {slot.label} ({slot.time} WIB)
                        </span>
                        <span className="text-[11px] font-medium text-slate-500">Nonaktif</span>
                      </div>
                    );
                  }

                  return (
                    <label
                      key={slot.id}
                      htmlFor={`slot-check-${slot.id}`}
                      className={`min-h-[56px] px-3.5 py-3 rounded-xl border-2 flex items-center justify-between gap-3 transition-colors duration-150 cursor-pointer ${
                        checked
                          ? 'border-brand-orange bg-orange-50/70'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <input
                        id={`slot-check-${slot.id}`}
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCheckoutSlot(slot.id)}
                        className="sr-only"
                      />
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className={`w-5 h-5 rounded-full inline-flex items-center justify-center shrink-0 transition-colors ${
                            checked
                              ? 'bg-brand-orange text-white'
                              : 'border-2 border-slate-300 bg-white'
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5" />}
                        </span>
                        <div>
                          <span className="block text-sm font-bold text-slate-900">
                            Makan {slot.label}
                          </span>
                          <span className="block text-[11px] text-slate-600 tabular-nums">
                            Antar {slot.time} WIB ·{' '}
                            {slot.id === 'pagi' ? 'Mulai besok' : 'Mulai hari ini'}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`text-sm font-bold tabular-nums ${
                          checked ? 'text-brand-orange' : 'text-slate-900'
                        }`}
                      >
                        {formatRupiah(adjustedPrice)}
                      </span>
                    </label>
                  );
                })}
              </div>

              {formErrors.slots && (
                <p role="alert" className="text-xs font-medium text-rose-700 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {formErrors.slots}
                </p>
              )}
            </section>

            {/* 3. Pilih Varian Paket & Preview Menu Senin–Jumat */}
            <section className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border border-slate-200/70 space-y-3">
              <h2 className="text-sm font-bold text-slate-900">3. Varian Paket &amp; Contoh Menu</h2>

              <div className="space-y-2">
                {activeVariants.map((variant) => {
                  const isSelected = quote.variant?.id === variant.id;
                  const deltaLabel =
                    variant.priceDelta === 0
                      ? 'Standar'
                      : `${formatRupiah(variant.priceDelta, { showPlus: true })}/porsi`;

                  return (
                    <label
                      key={variant.id}
                      htmlFor={`variant-radio-${variant.id}`}
                      className={`min-h-[54px] px-3.5 py-3 rounded-xl border-2 flex items-start justify-between gap-3 transition-colors duration-150 cursor-pointer ${
                        isSelected
                          ? 'border-brand-orange bg-orange-50/70'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <input
                        id={`variant-radio-${variant.id}`}
                        type="radio"
                        name="catering-variant"
                        checked={isSelected}
                        onChange={() => setSelectedVariantId(variant.id)}
                        className="sr-only"
                      />
                      <div className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className={`w-5 h-5 mt-0.5 rounded-full inline-flex items-center justify-center shrink-0 transition-colors ${
                            isSelected
                              ? 'bg-brand-orange text-white'
                              : 'border-2 border-slate-300 bg-white'
                          }`}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5" />}
                        </span>
                        <div>
                          <span className="block text-sm font-bold text-slate-900">
                            {variant.name}
                          </span>
                          <span className="block text-xs text-slate-600 mt-0.5 leading-relaxed">
                            {variant.description}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 text-xs font-bold tabular-nums ${
                          isSelected ? 'text-brand-orange' : 'text-slate-700'
                        }`}
                      >
                        {deltaLabel}
                      </span>
                    </label>
                  );
                })}
              </div>

              {quote.variant && (
                <div className="pt-1 space-y-2.5">
                  <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Utensils className="w-3.5 h-3.5 text-brand-orange" aria-hidden="true" />
                    Preview Menu Senin–Jumat ({quote.variant.name})
                  </p>
                  <div className="rounded-xl bg-canvas divide-y divide-slate-200/70">
                    {quote.variant.sampleMenu.map((item) => (
                      <div key={item.day} className="px-3 py-2 flex items-start gap-2.5 text-xs">
                        <span className="w-12 shrink-0 font-bold text-slate-800">{item.day}</span>
                        <span className="text-slate-700 leading-relaxed">{item.menu}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* 4. Preferensi Cepat (Selectable Pills) */}
            <section className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border border-slate-200/70 space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900">4. Preferensi Menu</h2>
                <span className="text-[11px] text-slate-500">Opsional</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {PREFERENCE_OPTIONS.map((pref) => {
                  const active = selectedPreferences.includes(pref);
                  return (
                    <button
                      key={pref}
                      type="button"
                      aria-pressed={active}
                      onClick={() => togglePreference(pref)}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-full border-2 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${
                        active
                          ? 'border-brand-orange bg-brand-orange text-white'
                          : 'border-slate-200 bg-canvas text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                      {pref}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 5. Alamat Pengantaran Kos */}
            <section className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border border-slate-200/70 space-y-3.5">
              <h2 className="text-sm font-bold text-slate-900">5. Alamat Pengantaran Kos</h2>

              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-kos-address"
                  className="block text-xs font-semibold text-slate-800"
                >
                  Nama Kos &amp; Alamat Lengkap
                </label>
                <textarea
                  id="checkout-kos-address"
                  rows={2}
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    if (formErrors.address) {
                      setFormErrors((prev) => ({ ...prev, address: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(formErrors.address)}
                  placeholder="Contoh: Kos Putra Melati, Jl. Gondang Raya No. 14, Tembalang"
                  className={`w-full rounded-xl border px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 bg-canvas focus:bg-white ${
                    formErrors.address ? 'border-rose-600' : 'border-slate-200'
                  }`}
                />
                {formErrors.address && (
                  <p role="alert" className="text-xs font-medium text-rose-700 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {formErrors.address}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-dropoff-note"
                  className="block text-xs font-semibold text-slate-800"
                >
                  Catatan Titip Makanan (Opsional)
                </label>
                <input
                  id="checkout-dropoff-note"
                  type="text"
                  value={dropoffNote}
                  onChange={(e) => setDropoffNote(e.target.value)}
                  placeholder="Contoh: Titip rak depan kamar 4"
                  className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 bg-canvas focus:bg-white"
                />
              </div>
            </section>

            {/* 6. Saldo Kredit Porsi (BR-03) */}
            {(quote.maxUsableCredits > 0 || otherCreditsCount > 0) && (
              <section className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border border-slate-200/70 space-y-2.5">
                <h2 className="text-sm font-bold text-slate-900">Voucher Saldo Kredit Porsi</h2>
                {quote.maxUsableCredits > 0 ? (
                  <label
                    htmlFor="toggle-use-credits"
                    className={`p-3.5 rounded-xl border-2 flex items-start justify-between gap-3 cursor-pointer transition-colors ${
                      useCredits
                        ? 'border-brand-orange bg-orange-50/70'
                        : 'border-slate-200 bg-canvas'
                    }`}
                  >
                    <input
                      id="toggle-use-credits"
                      type="checkbox"
                      checked={useCredits}
                      onChange={(e) => setUseCredits(e.target.checked)}
                      className="sr-only"
                    />
                    <div className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`w-5 h-5 mt-0.5 rounded-full inline-flex items-center justify-center shrink-0 ${
                          useCredits
                            ? 'bg-brand-orange text-white'
                            : 'border-2 border-slate-300 bg-white'
                        }`}
                      >
                        {useCredits && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <div>
                        <span className="block text-xs font-bold text-slate-900">
                          Pakai {quote.maxUsableCredits} Kredit Porsi (-
                          {formatRupiah(quote.maxCreditDiscount)})
                        </span>
                        <span className="block text-[11px] text-slate-600 mt-0.5">
                          Otomatis memotong harga untuk slot yang cocok di {selectedCatering.name}.
                        </span>
                      </div>
                    </div>
                    <Sparkles className="w-4 h-4 text-brand-orange shrink-0" aria-hidden="true" />
                  </label>
                ) : (
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Anda memiliki {otherCreditsCount} kredit porsi di mitra/slot lain. Kredit hanya
                    berlaku untuk mitra dan slot yang sama.
                  </p>
                )}
              </section>
            )}

            {/* 7. Ringkasan Biaya (BR-03) */}
            <section className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border border-slate-200/70 space-y-2.5">
              <h2 className="text-sm font-bold text-slate-900">Ringkasan Pembayaran</h2>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between text-slate-600">
                  <span>
                    Subtotal ({quote.totalPortions} porsi · {quote.periodMeta.activeDays} hari)
                  </span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {formatRupiah(quote.subtotal)}
                  </span>
                </div>

                {quote.creditDiscount > 0 && (
                  <div className="flex items-center justify-between text-emerald-700 font-semibold">
                    <span>Potongan Kredit Porsi ({quote.appliedCreditCount} slot)</span>
                    <span className="tabular-nums">-{formatRupiah(quote.creditDiscount)}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-slate-600">
                  <span>Biaya Layanan Aplikasi</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {formatRupiah(quote.serviceFee)}
                  </span>
                </div>

                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-sm font-bold text-slate-900">
                  <span>Total Bayar</span>
                  <span className="text-base text-brand-orange tabular-nums font-display">
                    {formatRupiah(quote.totalPayable)}
                  </span>
                </div>
              </div>

              <div className="pt-1 flex items-center gap-1.5 text-[11px] text-emerald-800">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Dilindungi sistem Escrow QRIS PorsiKu</span>
              </div>

              {formErrors.submit && (
                <p role="alert" className="text-xs font-medium text-rose-700">
                  {formErrors.submit}
                </p>
              )}
            </section>
          </div>

          {/* Sticky Bottom Checkout Bar ala GoFood */}
          <div className="sticky bottom-0 z-20 bg-white border-t border-slate-200 px-4 py-3 shadow-[0_-6px_20px_rgba(15,23,42,0.08)] flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] text-slate-500 truncate">
                Total (incl. layanan {formatRupiah(quote.serviceFee)})
              </p>
              <p className="text-lg font-bold text-slate-900 tabular-nums font-display leading-tight">
                {formatRupiah(quote.totalPayable)}
              </p>
            </div>
            <button
              type="submit"
              className="shrink-0 min-h-[46px] px-5 py-2.5 rounded-xl bg-brand-orange hover:bg-brand-orange-dark text-white font-bold text-sm transition-colors duration-150 cursor-pointer shadow-xs"
            >
              Lanjut Bayar QRIS
            </button>
          </div>
        </form>

        <QrisModal
          isOpen={isQrisOpen}
          onClose={() => setIsQrisOpen(false)}
          onConfirmPayment={handleConfirmQrisPayment}
          merchantName={`${selectedCatering.name} (via PorsiKu Escrow)`}
          subtitle={`Paket ${quote.periodMeta.label} · ${quote.variant?.name}`}
          amount={quote.totalPayable}
          escrowNote="Dana ditahan aman dan dicairkan berkala ke mitra setelah pesanan terkirim."
          confirmLabel="Simulasikan Bayar Berhasil"
          accentVariant="student"
        />
      </div>
    );
  }

  // =========================================================
  // VIEW 1: MARKETPLACE HOME (GOFOOD-INSPIRED)
  // =========================================================
  return (
    <div className="flex-1 flex flex-col bg-canvas pb-6">
      {/* Header Lokasi, Pill Search Bar, & Scrollable Filter Chips */}
      <header className="bg-white px-4 pt-3.5 pb-3.5 border-b border-slate-200/80 space-y-3">
        {/* Bar Lokasi Antar */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setStudentTab('profile')}
            className="flex items-center gap-2 min-w-0 text-left group cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full bg-orange-50 text-brand-orange inline-flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <span className="block text-[11px] font-medium text-slate-500 leading-none">
                Antar ke
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-bold text-slate-900 mt-0.5 truncate max-w-[235px]">
                Tembalang, Semarang
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
              </span>
            </div>
          </button>

          <span className="shrink-0 font-display text-sm font-bold text-brand-orange">
            PorsiKu
          </span>
        </div>

        {/* Search Bar Berbentuk Pill */}
        <div className="relative">
          <label htmlFor="explore-search" className="sr-only">
            Cari mitra katering atau menu
          </label>
          <Search
            className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="explore-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Mau langganan makan apa hari ini?"
            className="w-full min-h-[42px] pl-10 pr-9 py-2 rounded-full border border-slate-200 bg-canvas focus:bg-white text-sm text-slate-900 placeholder:text-slate-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Hapus kata kunci pencarian"
              className="w-7 h-7 rounded-full text-slate-500 hover:text-slate-800 absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Filter Chips Horizontal Scrollable */}
        <div className="w-full overflow-hidden">
          <div
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
            role="group"
            aria-label="Filter wilayah dan slot makan"
          >
            {AREA_FILTERS.map((area) => {
              const active = areaFilter === area;
              return (
                <button
                  key={area}
                  type="button"
                  onClick={() => setAreaFilter(area)}
                  aria-pressed={active}
                  className={`shrink-0 whitespace-nowrap min-h-[34px] px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'bg-canvas text-slate-700 border border-slate-200 hover:bg-slate-200/70'
                  }`}
                >
                  {area === 'Semua' ? 'Semua Wilayah' : area}
                </button>
              );
            })}

            <span aria-hidden="true" className="w-px h-5 bg-slate-200 shrink-0" />

            {SLOT_FILTERS.map((slot) => {
              const active = slotFilter === slot.id;
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => setSlotFilter(slot.id)}
                  aria-pressed={active}
                  className={`shrink-0 whitespace-nowrap min-h-[34px] px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'border-brand-orange bg-orange-50 text-brand-orange'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {slot.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <div className="px-3.5 pt-3.5 space-y-3.5">
        {/* Banner Konfirmasi Pembayaran Berhasil */}
        {checkoutSuccessInfo && (
          <div
            role="status"
            className="rounded-2xl p-3.5 bg-emerald-50 border border-emerald-200 flex items-start justify-between gap-2.5 shadow-xs"
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2
                className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="text-xs font-bold text-emerald-950">
                  Pembayaran {formatRupiah(checkoutSuccessInfo.totalPaid)} Lunas!
                </p>
                <p className="text-xs text-emerald-900 leading-relaxed">
                  Langganan {checkoutSuccessInfo.periodLabel} di{' '}
                  <strong>{checkoutSuccessInfo.cateringName}</strong> sudah aktif.
                </p>
                <button
                  type="button"
                  onClick={() => setStudentTab('schedule')}
                  className="text-xs font-bold text-emerald-900 underline underline-offset-2 cursor-pointer"
                >
                  Buka Jadwal Makan Sekarang →
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCheckoutSuccessInfo(null)}
              aria-label="Tutup pesan konfirmasi"
              className="w-7 h-7 rounded-full text-emerald-800 hover:bg-emerald-100 inline-flex items-center justify-center cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Indikator Langganan Aktif (BR-01) */}
        {activeStudentSubscription && !checkoutSuccessInfo && (
          <div className="rounded-2xl px-3.5 py-2.5 bg-white border border-emerald-200 shadow-xs flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-2 text-slate-800 min-w-0">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
              <span className="truncate">
                Aktif di <strong>{activeStudentSubscription.cateringName}</strong>
              </span>
            </span>
            <button
              type="button"
              onClick={() => setStudentTab('schedule')}
              className="shrink-0 font-bold text-brand-orange hover:underline cursor-pointer"
            >
              Lihat Jadwal →
            </button>
          </div>
        )}

        {/* 1 Banner Ringkas Keunggulan PorsiKu */}
        <section
          aria-label="Keunggulan layanan PorsiKu"
          className="rounded-2xl p-4 bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white shadow-[0_6px_18px_-6px_rgba(234,88,12,0.45)] flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-white/15 inline-flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-amber-200" aria-hidden="true" />
          </div>
          <div className="space-y-0.5 min-w-0">
            <h1 className="text-sm font-bold leading-snug text-white">
              Langganan fleksibel · Skip <span className="whitespace-nowrap">H-12 jam</span> dapat kredit porsi
            </h1>
            <p className="text-[11px] text-orange-100 leading-relaxed">
              Menu rumahan &amp; sehat diantar rutin ke kos, aman dengan Escrow QRIS.
            </p>
          </div>
        </section>

        {/* Daftar Kartu Mitra Katering dengan Foto Makanan Nyata */}
        <div className="flex items-baseline justify-between px-0.5">
          <h2 className="text-base font-bold text-slate-900">Pilihan Katering Terdekat</h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {filteredCaterings.length} mitra
          </span>
        </div>

        {filteredCaterings.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center space-y-3 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)]">
            <p className="text-sm font-bold text-slate-900">
              Tidak ada katering yang sesuai filter
            </p>
            <p className="text-xs text-slate-600">
              Coba ganti filter wilayah atau slot makan untuk melihat pilihan lainnya.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setAreaFilter('Semua');
                setSlotFilter('all');
              }}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-brand-orange text-white text-xs font-bold cursor-pointer"
            >
              Atur Ulang Filter
            </button>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredCaterings.map((catering) => {
              const priceRange = getCateringPriceRange(catering);
              const displayMeta = getCateringDisplayMeta(catering);
              const activeSlots = catering.slots.filter((s) => s.active);
              const isSubscribedHere = activeStudentSubscription?.cateringId === catering.id;

              return (
                <button
                  key={catering.id}
                  type="button"
                  onClick={() => openDetail(catering.id)}
                  className="w-full bg-white rounded-2xl overflow-hidden shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] border border-slate-200/70 hover:border-orange-300 text-left transition-colors duration-150 cursor-pointer block"
                >
                  {/* Foto Makanan 16:9 */}
                  <div className="relative aspect-[16/9] w-full bg-slate-100 overflow-hidden">
                    <FoodPhoto
                      src={displayMeta.image}
                      alt={displayMeta.imageAlt}
                      className="w-full h-full object-cover"
                    />
                    {/* Rating Badge */}
                    <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 text-slate-900 text-xs font-bold shadow-xs tabular-nums">
                      <Star
                        className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                        aria-hidden="true"
                      />
                      {displayMeta.rating.toFixed(1)}
                    </span>

                    {/* Status Aktif atau Wilayah */}
                    <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                      {isSubscribedHere && (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-bold shadow-xs">
                          Aktif
                        </span>
                      )}
                      <span className="px-2.5 py-1 rounded-full bg-slate-950/75 text-white text-[11px] font-semibold">
                        {catering.area}
                      </span>
                    </div>
                  </div>

                  {/* Body Kartu */}
                  <div className="p-3.5 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-slate-900 leading-snug">
                        {catering.name}
                      </h3>
                      <ChevronRight
                        className="w-4 h-4 text-slate-400 shrink-0 mt-1"
                        aria-hidden="true"
                      />
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {catering.tagline}
                    </p>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="space-y-0.5 min-w-0">
                        <p className="text-[11px] text-slate-500">
                          {catering.operationalLabel
                            .replace(' (Minggu libur)', '')
                            .replace(' (Sabtu–Minggu libur)', '')}
                        </p>
                        <p className="text-[11px] font-medium text-slate-700 truncate">
                          Slot: {activeSlots.map((s) => s.label).join(' · ') || 'Belum ada'}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="block text-[10px] text-slate-500">Mulai dari</span>
                        <span className="block text-sm font-bold text-brand-orange tabular-nums">
                          {formatRupiah(priceRange.min)}/porsi
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

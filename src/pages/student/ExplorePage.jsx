import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Lock,
  MapPin,
  Search,
  Sparkles,
  Utensils,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import QrisModal from '../../components/QrisModal';
import {
  PERIOD_OPTIONS,
  PREFERENCE_OPTIONS,
  formatDateIndo,
  formatRupiah,
  getCateringPriceRange,
} from '../../data/mockData';

const AREA_FILTERS = ['Semua', 'Tembalang', 'Banyumanik'];
const SLOT_FILTERS = [
  { id: 'all', label: 'Semua Slot' },
  { id: 'pagi', label: 'Pagi' },
  { id: 'siang', label: 'Siang' },
  { id: 'malam', label: 'Malam' },
];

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
  // VIEW 2: DETAIL MITRA KATERING
  // =========================================================
  if (view === 'detail' && selectedCatering) {
    const subscribeEligibility = canSubscribeToCatering(selectedCatering.id);
    const priceRange = getCateringPriceRange(selectedCatering);
    const activeVariants = selectedCatering.variants.filter((v) => v.active !== false);
    const currentPreviewVariant =
      activeVariants.find((v) => v.id === previewVariantId) || activeVariants[0];

    return (
      <div className="flex-1 flex flex-col bg-white">
        {/* Top Bar Detail */}
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-3 py-2.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setView('list')}
            className="min-h-[40px] px-2.5 py-1.5 rounded-md text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Daftar Katering
          </button>
        </header>

        <div className="flex-1 divide-y divide-slate-200">
          {/* Identitas Mitra */}
          <section className="px-4 py-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <h1 className="text-xl font-bold text-slate-900">{selectedCatering.name}</h1>
              <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
                {selectedCatering.area}
              </span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{selectedCatering.tagline}</p>

            <dl className="pt-1 space-y-2 text-xs text-slate-700">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" aria-hidden="true" />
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
                    Pengajuan skip maksimal{' '}
                    <strong className="font-semibold text-slate-900">
                      H-{selectedCatering.cutoffHours} jam
                    </strong>{' '}
                    sebelum jam pengantaran
                  </dd>
                </div>
              </div>
            </dl>
          </section>

          {/* Slot & Harga Dasar */}
          <section className="px-4 py-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900">Slot Pengantaran &amp; Harga Dasar</h2>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
              {selectedCatering.slots.map((slot) => (
                <div
                  key={slot.id}
                  className={`px-3.5 py-3 flex items-center justify-between gap-3 ${
                    slot.active ? 'bg-white' : 'bg-slate-50'
                  }`}
                >
                  <div>
                    <p
                      className={`text-sm font-semibold ${
                        slot.active ? 'text-slate-900' : 'text-slate-500'
                      }`}
                    >
                      Makan {slot.label}
                    </p>
                    <p className="text-xs text-slate-600 tabular-nums">
                      Diantar sekitar pukul {slot.time} WIB
                    </p>
                  </div>
                  {slot.active ? (
                    <span className="text-sm font-semibold text-slate-900 tabular-nums">
                      {formatRupiah(slot.price)}/porsi
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-sm bg-slate-200 text-slate-700 text-[11px] font-medium">
                      Tidak Tersedia
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Varian Paket & Contoh Menu */}
          <section className="px-4 py-5 space-y-3.5">
            <h2 className="text-base font-bold text-slate-900">Varian Paket &amp; Contoh Menu</h2>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pilih varian menu">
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
                    className={`min-h-[40px] px-3 py-2 rounded-md border text-left transition-colors duration-150 cursor-pointer ${
                      isSelected
                        ? 'border-brand-amber-strong bg-amber-50/80 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="block text-xs font-semibold">{variant.name}</span>
                    <span className="block text-[11px] text-slate-600 tabular-nums">
                      {deltaText}
                    </span>
                  </button>
                );
              })}
            </div>

            {currentPreviewVariant && (
              <div className="space-y-3 pt-1">
                <p className="text-xs text-slate-600 leading-relaxed">
                  {currentPreviewVariant.description}
                </p>
                <div className="border border-slate-200 rounded-lg divide-y divide-slate-100">
                  {currentPreviewVariant.sampleMenu.map((row) => (
                    <div key={row.day} className="px-3.5 py-2.5 flex items-start gap-3 text-xs">
                      <span className="w-14 shrink-0 font-semibold text-slate-900">{row.day}</span>
                      <span className="text-slate-700 leading-relaxed">{row.menu}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Sticky Footer CTA dengan Pengecekan BR-01 & BR-06 */}
        <footer className="sticky bottom-0 bg-white border-t border-slate-200 p-4 space-y-2.5">
          {!subscribeEligibility.allowed ? (
            <>
              <div
                role="status"
                className="rounded-lg bg-rose-50 border border-rose-200 p-3 flex items-start gap-2.5"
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
                      className="text-xs font-semibold text-rose-800 underline underline-offset-2 hover:text-rose-950 cursor-pointer"
                    >
                      Lihat Langganan Aktif Saya
                    </button>
                  )}
                </div>
              </div>
              <button
                type="button"
                disabled
                className="w-full min-h-[46px] px-4 py-2.5 rounded-md bg-slate-200 text-slate-500 font-semibold text-sm cursor-not-allowed"
              >
                Langganan Paket Ini
              </button>
            </>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-slate-600">Kisaran harga</p>
                <p className="text-sm font-bold text-slate-900 tabular-nums">{priceRange.label}</p>
              </div>
              <button
                type="button"
                onClick={openCheckout}
                className="min-h-[46px] px-5 py-2.5 rounded-md bg-brand-amber-strong hover:bg-amber-800 text-white font-semibold text-sm transition-colors duration-150 cursor-pointer"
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
  // VIEW 3: CHECKOUT & ATUR MENU RINGKAS
  // =========================================================
  if (view === 'checkout' && selectedCatering && quote) {
    const activeVariants = selectedCatering.variants.filter((v) => v.active !== false);
    const otherCreditsCount = studentPortionCredits
      .filter((c) => c.cateringId !== selectedCatering.id)
      .reduce((sum, c) => sum + c.count, 0);

    return (
      <div className="flex-1 flex flex-col bg-white">
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-3 py-2.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setView('detail')}
            className="min-h-[40px] px-2.5 py-1.5 rounded-md text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Atur Paket Langganan
          </button>
        </header>

        <form onSubmit={handleCheckoutSubmit} noValidate className="flex-1 flex flex-col">
          <div className="flex-1 divide-y divide-slate-200">
            {/* Ringkasan Mitra */}
            <div className="px-4 py-3.5 bg-slate-50 flex items-center justify-between gap-2">
              <div>
                <h1 className="text-base font-bold text-slate-900">{selectedCatering.name}</h1>
                <p className="text-xs text-slate-600">{selectedCatering.operationalLabel}</p>
              </div>
              <span className="text-xs font-medium text-slate-700 bg-white border border-slate-200 px-2.5 py-1 rounded-full">
                {selectedCatering.area}
              </span>
            </div>

            {/* 1. Pilih Periode */}
            <section className="px-4 py-5 space-y-3">
              <h2 className="text-sm font-bold text-slate-900">Periode Langganan</h2>
              <div className="grid grid-cols-2 gap-2.5">
                {PERIOD_OPTIONS.map((opt) => {
                  const isSelected = periodId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPeriodId(opt.id)}
                      aria-pressed={isSelected}
                      className={`min-h-[60px] p-3 rounded-lg border text-left transition-colors duration-150 cursor-pointer ${
                        isSelected
                          ? 'border-brand-amber-strong bg-amber-50/80 text-slate-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="block text-sm font-bold">{opt.label}</span>
                      <span className="block text-xs text-slate-600 mt-0.5 tabular-nums">
                        {opt.activeDays} hari aktif · Maks. {opt.maxSkip} skip
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed tabular-nums">
                Periode aktif:{' '}
                <strong className="font-semibold text-slate-800">
                  {formatDateIndo(quote.startDate, { includeDay: false })} –{' '}
                  {formatDateIndo(quote.endDate, { includeDay: false })}
                </strong>{' '}
                (dimulai Hari Ini, hari libur mitra otomatis dilewati).
              </p>
            </section>

            {/* 2. Pilih Slot Makan */}
            <section className="px-4 py-5 space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900">Slot Makan Harian</h2>
                <span className="text-xs text-slate-600">Bisa pilih lebih dari 1</span>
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
                        className="px-3.5 py-3 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between opacity-75"
                      >
                        <span className="text-sm text-slate-500">
                          {slot.label} ({slot.time} WIB)
                        </span>
                        <span className="text-xs font-medium text-slate-500">Slot Nonaktif</span>
                      </div>
                    );
                  }

                  return (
                    <label
                      key={slot.id}
                      htmlFor={`slot-check-${slot.id}`}
                      className={`min-h-[48px] px-3.5 py-3 rounded-lg border flex items-center justify-between gap-3 transition-colors duration-150 cursor-pointer ${
                        checked
                          ? 'border-brand-amber-strong bg-amber-50/70'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          id={`slot-check-${slot.id}`}
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCheckoutSlot(slot.id)}
                          className="w-4 h-4 accent-amber-700 rounded cursor-pointer"
                        />
                        <div>
                          <span className="block text-sm font-semibold text-slate-900">
                            {slot.label}
                          </span>
                          <span className="block text-xs text-slate-600 tabular-nums">
                            Antar pukul {slot.time} WIB ·{' '}
                            {slot.id === 'pagi' ? 'Mulai besok' : 'Mulai hari ini'}
                          </span>
                        </div>
                      </div>
                      <span className="text-sm font-semibold text-slate-900 tabular-nums">
                        {formatRupiah(adjustedPrice)}/porsi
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
            <section className="px-4 py-5 space-y-3">
              <h2 className="text-sm font-bold text-slate-900">Varian Paket &amp; Preview Menu</h2>

              <div className="space-y-2">
                {activeVariants.map((variant) => {
                  const isSelected = quote.variant?.id === variant.id;
                  const deltaLabel =
                    variant.priceDelta === 0
                      ? 'Harga dasar'
                      : `${formatRupiah(variant.priceDelta, { showPlus: true })}/porsi`;

                  return (
                    <label
                      key={variant.id}
                      htmlFor={`variant-radio-${variant.id}`}
                      className={`min-h-[48px] px-3.5 py-3 rounded-lg border flex items-start justify-between gap-3 transition-colors duration-150 cursor-pointer ${
                        isSelected
                          ? 'border-brand-amber-strong bg-amber-50/70'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          id={`variant-radio-${variant.id}`}
                          type="radio"
                          name="catering-variant"
                          checked={isSelected}
                          onChange={() => setSelectedVariantId(variant.id)}
                          className="w-4 h-4 mt-0.5 accent-amber-700 cursor-pointer"
                        />
                        <div>
                          <span className="block text-sm font-semibold text-slate-900">
                            {variant.name}
                          </span>
                          <span className="block text-xs text-slate-600 mt-0.5 leading-relaxed">
                            {variant.description}
                          </span>
                        </div>
                      </div>
                      <span className="shrink-0 text-xs font-semibold text-slate-800 tabular-nums">
                        {deltaLabel}
                      </span>
                    </label>
                  );
                })}
              </div>

              {quote.variant && (
                <div className="pt-1 space-y-2">
                  <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <Utensils className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                    Contoh Menu Senin–Jumat ({quote.variant.name})
                  </p>
                  <div className="border border-slate-200 rounded-lg divide-y divide-slate-100 bg-slate-50/50">
                    {quote.variant.sampleMenu.map((item) => (
                      <div key={item.day} className="px-3 py-2 flex items-start gap-2.5 text-xs">
                        <span className="w-12 shrink-0 font-semibold text-slate-800">
                          {item.day}
                        </span>
                        <span className="text-slate-700 leading-relaxed">{item.menu}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* 4. Preferensi Cepat */}
            <section className="px-4 py-5 space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900">Preferensi Menu</h2>
                <span className="text-xs text-slate-600">Opsional</span>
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
                      className={`min-h-[38px] px-3 py-1.5 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${
                        active
                          ? 'border-brand-amber-strong bg-amber-100/90 text-amber-950 font-semibold'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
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
            <section className="px-4 py-5 space-y-3.5">
              <h2 className="text-sm font-bold text-slate-900">Alamat Pengantaran Kos</h2>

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
                  className={`w-full rounded-md border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 bg-white ${
                    formErrors.address ? 'border-rose-600' : 'border-slate-300'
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
                  className="w-full min-h-[42px] rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 bg-white"
                />
              </div>
            </section>

            {/* 6. Saldo Kredit Porsi (BR-03) */}
            {(quote.maxUsableCredits > 0 || otherCreditsCount > 0) && (
              <section className="px-4 py-4 space-y-2">
                <h2 className="text-sm font-bold text-slate-900">Saldo Kredit Porsi</h2>
                {quote.maxUsableCredits > 0 ? (
                  <label
                    htmlFor="toggle-use-credits"
                    className="p-3 rounded-lg border border-amber-300 bg-amber-50/70 flex items-start justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex items-start gap-2.5">
                      <input
                        id="toggle-use-credits"
                        type="checkbox"
                        checked={useCredits}
                        onChange={(e) => setUseCredits(e.target.checked)}
                        className="w-4 h-4 mt-0.5 accent-amber-700 cursor-pointer"
                      />
                      <div>
                        <span className="block text-xs font-semibold text-slate-900">
                          Gunakan {quote.maxUsableCredits} Kredit Porsi pada slot yang cocok
                        </span>
                        <span className="block text-[11px] text-slate-700 mt-0.5">
                          Potongan langsung {formatRupiah(quote.maxCreditDiscount)} untuk{' '}
                          {selectedCatering.name}.
                        </span>
                      </div>
                    </div>
                    <Sparkles className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
                  </label>
                ) : (
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Anda memiliki {otherCreditsCount} kredit porsi di mitra/slot lain. Kredit hanya
                    dapat dipakai pada mitra dan slot makan yang sama.
                  </p>
                )}
              </section>
            )}

            {/* 7. Ringkasan Biaya (BR-03) */}
            <section className="px-4 py-5 space-y-3 bg-slate-50/70">
              <h2 className="text-sm font-bold text-slate-900">Ringkasan Pembayaran</h2>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between text-slate-700">
                  <span>
                    Subtotal Porsi ({quote.totalPortions} porsi · {quote.periodMeta.activeDays} hari)
                  </span>
                  <span className="font-medium tabular-nums">{formatRupiah(quote.subtotal)}</span>
                </div>

                {quote.creditDiscount > 0 && (
                  <div className="flex items-center justify-between text-emerald-800 font-medium">
                    <span>Potongan Kredit Porsi ({quote.appliedCreditCount} slot)</span>
                    <span className="tabular-nums">-{formatRupiah(quote.creditDiscount)}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-slate-700">
                  <span>Biaya Layanan Aplikasi</span>
                  <span className="font-medium tabular-nums">{formatRupiah(quote.serviceFee)}</span>
                </div>

                <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between text-sm font-bold text-slate-900">
                  <span>Total Bayar</span>
                  <span className="text-base tabular-nums font-display">
                    {formatRupiah(quote.totalPayable)}
                  </span>
                </div>
              </div>

              {formErrors.submit && (
                <p role="alert" className="text-xs font-medium text-rose-700">
                  {formErrors.submit}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[48px] mt-1 px-4 py-3 rounded-md bg-brand-amber-strong hover:bg-amber-800 text-white font-semibold text-sm transition-colors duration-150 cursor-pointer tabular-nums"
              >
                Bayar dengan QRIS · {formatRupiah(quote.totalPayable)}
              </button>
            </section>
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
  // VIEW 1: DAFTAR MARKETPLACE KATERING (DEFAULT)
  // =========================================================
  return (
    <div className="flex-1 flex flex-col bg-white">
      {/* Header & Pencarian */}
      <header className="px-4 pt-4 pb-3.5 border-b border-slate-200 space-y-3 bg-white">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Eksplor Katering</h1>
          <p className="text-xs text-slate-600 mt-0.5">
            Langganan makan harian mahasiswa area UNDIP Tembalang &amp; Banyumanik
          </p>
        </div>

        {/* Input Pencarian */}
        <div className="relative">
          <label htmlFor="explore-search" className="sr-only">
            Cari mitra katering atau menu
          </label>
          <Search
            className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="explore-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama katering atau menu..."
            className="w-full min-h-[42px] pl-9 pr-9 py-2 rounded-md border border-slate-300 bg-slate-50 focus:bg-white text-sm text-slate-900 placeholder:text-slate-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Hapus kata kunci pencarian"
              className="w-7 h-7 rounded-md text-slate-500 hover:text-slate-800 absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Filter Wilayah & Slot */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label="Filter wilayah">
            {AREA_FILTERS.map((area) => {
              const active = areaFilter === area;
              return (
                <button
                  key={area}
                  type="button"
                  onClick={() => setAreaFilter(area)}
                  aria-pressed={active}
                  className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-medium transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {area === 'Semua' ? 'Semua Wilayah' : area}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label="Filter slot makan">
            {SLOT_FILTERS.map((slot) => {
              const active = slotFilter === slot.id;
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => setSlotFilter(slot.id)}
                  aria-pressed={active}
                  className={`min-h-[32px] px-2.5 py-1 rounded-full border text-xs font-medium transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'border-brand-amber-strong bg-amber-50 text-amber-950 font-semibold'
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

      {/* Banner Konfirmasi Pembayaran Baru Saja Berhasil */}
      {checkoutSuccessInfo && (
        <div
          role="status"
          className="px-4 py-3.5 bg-emerald-50 border-b border-emerald-200 flex items-start justify-between gap-3"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2
              className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="text-xs font-semibold text-emerald-950">
                Pembayaran {formatRupiah(checkoutSuccessInfo.totalPaid)} Lunas!
              </p>
              <p className="text-xs text-emerald-900 leading-relaxed">
                Paket {checkoutSuccessInfo.periodLabel} di{' '}
                <strong>{checkoutSuccessInfo.cateringName}</strong> sudah aktif dan jadwal makan
                telah terbentuk.
              </p>
              <button
                type="button"
                onClick={() => setStudentTab('schedule')}
                className="text-xs font-semibold text-emerald-900 underline underline-offset-2 hover:text-emerald-950 cursor-pointer"
              >
                Buka Jadwal Makan Sekarang →
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCheckoutSuccessInfo(null)}
            aria-label="Tutup pesan konfirmasi"
            className="w-7 h-7 rounded text-emerald-800 hover:bg-emerald-100 inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Indikator Ringkas jika Sudah Punya Langganan Aktif (BR-01) */}
      {activeStudentSubscription && !checkoutSuccessInfo && (
        <div className="px-4 py-2.5 bg-amber-50/70 border-b border-amber-200 flex items-center justify-between gap-2 text-xs">
          <span className="text-slate-800 truncate">
            Aktif di <strong>{activeStudentSubscription.cateringName}</strong>
          </span>
          <button
            type="button"
            onClick={() => setStudentTab('schedule')}
            className="shrink-0 font-semibold text-amber-900 hover:underline cursor-pointer"
          >
            Lihat Jadwal →
          </button>
        </div>
      )}

      {/* Daftar Mitra Katering */}
      {filteredCaterings.length === 0 ? (
        <div className="flex-1 px-6 py-14 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-900">
            Tidak ada katering yang sesuai filter
          </p>
          <p className="text-xs text-slate-600">
            Coba ubah wilayah atau slot makan untuk melihat daftar mitra lainnya.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setAreaFilter('Semua');
              setSlotFilter('all');
            }}
            className="min-h-[40px] px-4 py-2 rounded-md border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            Atur Ulang Filter
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200">
          {filteredCaterings.map((catering) => {
            const priceRange = getCateringPriceRange(catering);
            const activeSlotLabels = catering.slots
              .filter((s) => s.active)
              .map((s) => s.label)
              .join(' · ');
            const isSubscribedHere = activeStudentSubscription?.cateringId === catering.id;

            return (
              <button
                key={catering.id}
                type="button"
                onClick={() => openDetail(catering.id)}
                className="w-full px-4 py-4 text-left hover:bg-slate-50 transition-colors duration-150 cursor-pointer flex items-start justify-between gap-3"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base font-bold text-slate-900">{catering.name}</h2>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-medium">
                      {catering.area}
                    </span>
                    {isSubscribedHere && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[11px] font-semibold">
                        Aktif
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {catering.tagline}
                  </p>

                  <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-700">
                    <span>{catering.operationalLabel.replace(' (Minggu libur)', '').replace(' (Sabtu–Minggu libur)', '')}</span>
                    <span aria-hidden="true" className="text-slate-300">
                      •
                    </span>
                    <span>Slot: {activeSlotLabels || 'Belum ada'}</span>
                  </div>

                  <p className="text-sm font-bold text-amber-900 tabular-nums pt-0.5">
                    {priceRange.label}
                  </p>
                </div>

                <ChevronRight
                  className="w-5 h-5 text-slate-400 shrink-0 mt-1"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

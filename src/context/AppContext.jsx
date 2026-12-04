import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  FREE_PLAN_MAX_CUSTOMERS,
  MANAGED_CATERING_ID,
  PERIOD_OPTIONS,
  PREFERENCE_OPTIONS,
  PRO_PLAN_PRICE,
  SERVICE_FEE,
  SIMULATED_DAY_AFTER,
  SIMULATED_TODAY,
  SIMULATED_TOMORROW,
  STORAGE_KEY,
  buildScheduleItemsForSubscription,
  createInitialDemoState,
  formatDateIndo,
  getDayNameIndo,
  getSlotOperationalDates,
} from '../data/mockData';

const AppContext = createContext(null);

const SLOT_ORDER = { pagi: 1, siang: 2, malam: 3 };

function loadInitialState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialDemoState();
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      parsed.version === 2 &&
      Array.isArray(parsed.caterings) &&
      Array.isArray(parsed.subscriptions) &&
      Array.isArray(parsed.scheduleItems)
    ) {
      return parsed;
    }
  } catch {
    // Abaikan jika localStorage rusak atau tidak tersedia, gunakan state awal bersih
  }
  return createInitialDemoState();
}

export function AppProvider({ children }) {
  const [state, setState] = useState(loadInitialState);

  // Persistensi otomatis ke localStorage setiap kali state berubah
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Abaikan kegagalan kuota penyimpanan browser
    }
  }, [state]);

  // =========================================================
  // 1. NAVIGASI PERAN, TAB, & RESET DEMO
  // =========================================================

  const setActiveRole = useCallback((role) => {
    if (role !== 'student' && role !== 'catering') return;
    setState((prev) => ({ ...prev, activeRole: role }));
  }, []);

  const setStudentTab = useCallback((tab) => {
    setState((prev) => ({ ...prev, studentTab: tab }));
  }, []);

  const setCateringTab = useCallback((tab) => {
    setState((prev) => ({ ...prev, cateringTab: tab }));
  }, []);

  const resetDemo = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Abaikan jika gagal hapus
    }
    setState(createInitialDemoState());
  }, []);

  // =========================================================
  // 2. SELECTOR DASAR & PROFIL MAHASISWA
  // =========================================================

  const managedCatering = useMemo(
    () => state.caterings.find((c) => c.id === MANAGED_CATERING_ID) || state.caterings[0],
    [state.caterings]
  );

  const activeStudentSubscription = useMemo(
    () =>
      state.subscriptions.find(
        (sub) => sub.customerId === state.studentProfile.id && sub.status === 'Aktif'
      ) || null,
    [state.subscriptions, state.studentProfile.id]
  );

  const getCateringById = useCallback(
    (cateringId) => state.caterings.find((c) => c.id === cateringId) || null,
    [state.caterings]
  );

  const getCateringActiveCustomers = useCallback(
    (cateringId) =>
      state.subscriptions.filter(
        (sub) => sub.cateringId === cateringId && sub.status === 'Aktif'
      ),
    [state.subscriptions]
  );

  const getCateringActiveCustomerCount = useCallback(
    (cateringId) => getCateringActiveCustomers(cateringId).length,
    [getCateringActiveCustomers]
  );

  const updateStudentProfile = useCallback((updates) => {
    setState((prev) => {
      const nextProfile = {
        ...prev.studentProfile,
        ...updates,
      };

      // Sinkronkan alamat kos & catatan titip pada langganan aktif mahasiswa jika diubah
      const nextSubscriptions = prev.subscriptions.map((sub) => {
        if (sub.customerId === nextProfile.id && sub.status === 'Aktif') {
          return {
            ...sub,
            customerName: nextProfile.name,
            customerPhone: nextProfile.phone,
            address: updates.savedAddress ?? sub.address,
            dropoffNote: updates.savedDropoffNote ?? sub.dropoffNote,
          };
        }
        return sub;
      });

      return {
        ...prev,
        studentProfile: nextProfile,
        subscriptions: nextSubscriptions,
      };
    });
    return { ok: true };
  }, []);

  // =========================================================
  // 3. BR-01, BR-02, BR-03: KELAYAKAN LANGGANAN & CHECKOUT QRIS
  // =========================================================

  const canSubscribeToCatering = useCallback(
    (cateringId) => {
      const targetCatering = getCateringById(cateringId);
      if (!targetCatering) {
        return {
          allowed: false,
          code: 'NOT_FOUND',
          message: 'Mitra katering tidak ditemukan.',
        };
      }

      // BR-01: 1 Periode = 1 Katering Aktif
      if (activeStudentSubscription) {
        return {
          allowed: false,
          code: 'HAS_ACTIVE_SUB',
          message: `Anda sudah memiliki langganan aktif di ${activeStudentSubscription.cateringName} untuk periode ini.`,
        };
      }

      // BR-06: Cek batas kuota pelanggan aktif untuk mitra berstatus Paket Free
      const activeCount = getCateringActiveCustomerCount(targetCatering.id);
      const maxQuota = targetCatering.maxFreeCustomers || FREE_PLAN_MAX_CUSTOMERS;
      if (targetCatering.plan === 'free' && activeCount >= maxQuota) {
        return {
          allowed: false,
          code: 'CATERING_QUOTA_FULL',
          message: `Kuota pelanggan ${targetCatering.name} sedang penuh (${activeCount}/${maxQuota}) pada Paket Free.`,
        };
      }

      const hasActiveSlot = targetCatering.slots.some((s) => s.active);
      const hasActiveVariant = targetCatering.variants.some((v) => v.active !== false);
      if (!hasActiveSlot || !hasActiveVariant) {
        return {
          allowed: false,
          code: 'NO_PACKAGE_AVAILABLE',
          message: 'Mitra ini belum memiliki slot atau varian paket aktif.',
        };
      }

      return { allowed: true, code: 'OK', message: '' };
    },
    [activeStudentSubscription, getCateringActiveCustomerCount, getCateringById]
  );

  const studentPortionCredits = useMemo(
    () =>
      state.portionCredits.filter(
        (crd) => crd.customerId === state.studentProfile.id && crd.count > 0
      ),
    [state.portionCredits, state.studentProfile.id]
  );

  // Kalkulasi harga, jadwal aktif (lewati hari libur), biaya aplikasi Rp2.000, dan potong Kredit Porsi (BR-02 & BR-03)
  const calculateCheckoutQuote = useCallback(
    ({ cateringId, periodId = 'mingguan', slotIds = [], variantId, useCredits = false }) => {
      const catering = getCateringById(cateringId);
      if (!catering) return null;

      const periodMeta = PERIOD_OPTIONS.find((p) => p.id === periodId) || PERIOD_OPTIONS[0];
      const activeVariants = catering.variants.filter((v) => v.active !== false);
      const variant =
        activeVariants.find((v) => v.id === variantId) || activeVariants[0] || catering.variants[0];

      const orderedSlots = catering.slots
        .filter((s) => s.active && slotIds.includes(s.id))
        .sort((a, b) => (SLOT_ORDER[a.id] || 99) - (SLOT_ORDER[b.id] || 99));

      // Hitung jadwal operasional per slot:
      // Pada simulasi Senin 7 Des 08:00 WIB, slot Pagi (07:00) otomatis mulai Besok (Selasa) sebanyak activeDays penuh,
      // sedangkan slot Siang (12:00) & Malam (18:00) tetap dimulai Hari Ini (Senin) agar muncul di Daftar Antar Hari Ini.
      const allSelectedDatesSet = new Set();

      const slotBreakdown = orderedSlots.map((slot) => {
        const slotDates = getSlotOperationalDates(
          slot.time,
          periodMeta.activeDays,
          catering.operationalDays,
          state.simulatedNow
        );
        slotDates.forEach((d) => allSelectedDatesSet.add(d));

        const unitPrice = Math.max(0, slot.price + (variant?.priceDelta || 0));
        const portions = slotDates.length;
        const lineTotal = unitPrice * portions;

        const matchingCredit = state.portionCredits.find(
          (crd) =>
            crd.customerId === state.studentProfile.id &&
            crd.cateringId === catering.id &&
            crd.slotId === slot.id &&
            crd.count > 0
        );
        const availableCreditCount = matchingCredit ? matchingCredit.count : 0;
        const usableCreditCount = Math.min(availableCreditCount, portions);
        const creditValue = usableCreditCount * unitPrice;

        return {
          slotId: slot.id,
          slotLabel: slot.label,
          slotTime: slot.time,
          slotDates,
          slotStartDate: slotDates[0] || SIMULATED_TODAY,
          slotEndDate: slotDates[slotDates.length - 1] || SIMULATED_TODAY,
          basePrice: slot.price,
          unitPrice,
          portions,
          lineTotal,
          availableCreditCount,
          usableCreditCount,
          creditValue,
        };
      });

      const dates =
        allSelectedDatesSet.size > 0
          ? Array.from(allSelectedDatesSet).sort()
          : getSlotOperationalDates('12:00', periodMeta.activeDays, catering.operationalDays, state.simulatedNow);

      const subtotal = slotBreakdown.reduce((sum, item) => sum + item.lineTotal, 0);
      const totalPortions = slotBreakdown.reduce((sum, item) => sum + item.portions, 0);
      const maxUsableCredits = slotBreakdown.reduce(
        (sum, item) => sum + item.usableCreditCount,
        0
      );
      const maxCreditDiscount = slotBreakdown.reduce((sum, item) => sum + item.creditValue, 0);

      const appliedCreditCount = useCredits ? maxUsableCredits : 0;
      const creditDiscount = useCredits ? maxCreditDiscount : 0;
      const serviceFee = orderedSlots.length > 0 ? SERVICE_FEE : 0;
      const totalPayable =
        orderedSlots.length > 0 ? Math.max(0, subtotal - creditDiscount) + serviceFee : 0;

      return {
        catering,
        periodMeta,
        variant,
        orderedSlots,
        slotBreakdown,
        dates,
        startDate: dates[0] || SIMULATED_TODAY,
        endDate: dates[dates.length - 1] || SIMULATED_TODAY,
        totalPortions,
        subtotal,
        maxUsableCredits,
        maxCreditDiscount,
        appliedCreditCount,
        creditDiscount,
        serviceFee,
        totalPayable,
      };
    },
    [getCateringById, state.portionCredits, state.simulatedNow, state.studentProfile.id]
  );

  const checkoutSubscription = useCallback(
    ({
      cateringId,
      periodId = 'mingguan',
      slotIds = [],
      variantId,
      preferences = [],
      address = '',
      dropoffNote = '',
      useCredits = false,
    }) => {
      const eligibility = canSubscribeToCatering(cateringId);
      if (!eligibility.allowed) {
        return { ok: false, error: eligibility.message };
      }

      const trimmedAddress = address.trim();
      if (!trimmedAddress) {
        return { ok: false, error: 'Alamat kos wajib diisi untuk pengantaran.' };
      }

      const quote = calculateCheckoutQuote({
        cateringId,
        periodId,
        slotIds,
        variantId,
        useCredits,
      });

      if (!quote || quote.orderedSlots.length === 0) {
        return { ok: false, error: 'Pilih minimal 1 slot makan aktif.' };
      }

      const validPreferences = preferences.filter((pref) => PREFERENCE_OPTIONS.includes(pref));
      const cleanDropoffNote = dropoffNote.trim() || 'Titip di tempat penerimaan makanan kos';
      const timestamp = state.simulatedNow;
      const subId = `sub-stu-${Date.now()}`;
      const invId = `INV-20261207-${String(Math.floor(100 + Math.random() * 899))}`;

      const newSubscription = {
        id: subId,
        customerId: state.studentProfile.id,
        customerName: state.studentProfile.name,
        customerPhone: state.studentProfile.phone,
        isCurrentStudent: true,
        cateringId: quote.catering.id,
        cateringName: quote.catering.name,
        period: quote.periodMeta.id,
        periodLabel: quote.periodMeta.label,
        activeDaysCount: quote.periodMeta.activeDays,
        maxSkipQuota: quote.periodMeta.maxSkip,
        slotIds: quote.orderedSlots.map((s) => s.id),
        variantId: quote.variant.id,
        variantName: quote.variant.name,
        preferences: validPreferences,
        address: trimmedAddress,
        dropoffNote: cleanDropoffNote,
        status: 'Aktif',
        paymentStatus: 'Lunas',
        subtotal: quote.subtotal,
        serviceFee: quote.serviceFee,
        creditUsedCount: quote.appliedCreditCount,
        creditDiscount: quote.creditDiscount,
        totalPaid: quote.totalPayable,
        startDate: quote.startDate,
        endDate: quote.endDate,
        createdAt: timestamp,
      };

      const generatedSchedule = buildScheduleItemsForSubscription(
        newSubscription,
        quote.catering,
        state.simulatedNow
      );

      const slotSummaryLabel = quote.orderedSlots.map((s) => s.label).join(', ');
      const newInvoice = {
        id: invId,
        customerId: state.studentProfile.id,
        subscriptionId: subId,
        type: 'student_subscription',
        cateringId: quote.catering.id,
        cateringName: quote.catering.name,
        title: `Paket ${quote.periodMeta.label} · ${quote.variant.name} (${slotSummaryLabel})`,
        subtotal: quote.subtotal,
        serviceFee: quote.serviceFee,
        creditDiscount: quote.creditDiscount,
        totalPaid: quote.totalPayable,
        paymentMethod: 'QRIS Escrow',
        status: 'Lunas',
        paidAt: timestamp,
        periodRange: `${formatDateIndo(quote.startDate, { includeDay: false })} – ${formatDateIndo(
          quote.endDate,
          { includeDay: false }
        )}`,
      };

      setState((prev) => {
        // Potong saldo kredit porsi pada katering & slot yang dipakai
        const nextCredits = prev.portionCredits
          .map((crd) => {
            if (
              !useCredits ||
              crd.customerId !== prev.studentProfile.id ||
              crd.cateringId !== quote.catering.id
            ) {
              return crd;
            }
            const usedSlot = quote.slotBreakdown.find((b) => b.slotId === crd.slotId);
            if (!usedSlot || usedSlot.usableCreditCount <= 0) return crd;
            return {
              ...crd,
              count: Math.max(0, crd.count - usedSlot.usableCreditCount),
              updatedAt: timestamp,
            };
          })
          .filter((crd) => crd.count > 0);

        return {
          ...prev,
          studentProfile: {
            ...prev.studentProfile,
            savedAddress: trimmedAddress,
            savedDropoffNote: cleanDropoffNote,
          },
          subscriptions: [newSubscription, ...prev.subscriptions],
          scheduleItems: [...prev.scheduleItems, ...generatedSchedule],
          portionCredits: nextCredits,
          invoices: [newInvoice, ...prev.invoices],
        };
      });

      return { ok: true, subscription: newSubscription, invoice: newInvoice };
    },
    [
      calculateCheckoutQuote,
      canSubscribeToCatering,
      state.simulatedNow,
      state.studentProfile.id,
      state.studentProfile.name,
      state.studentProfile.phone,
    ]
  );

  // Simulasi selesaikan periode berjalan (opsional untuk menguji perpanjangan & pemakaian Kredit Porsi di checkout baru)
  const finishSubscriptionPeriod = useCallback((subscriptionId) => {
    setState((prev) => {
      const targetSub = prev.subscriptions.find((s) => s.id === subscriptionId);
      if (!targetSub) return prev;

      const nextSubscriptions = prev.subscriptions.map((sub) =>
        sub.id === subscriptionId ? { ...sub, status: 'Selesai' } : sub
      );
      const nextInvoices = prev.invoices.map((inv) =>
        inv.subscriptionId === subscriptionId ? { ...inv, status: 'Selesai' } : inv
      );
      const nextSchedule = prev.scheduleItems.filter(
        (item) => !(item.subscriptionId === subscriptionId && item.status === 'Terjadwal')
      );

      return {
        ...prev,
        subscriptions: nextSubscriptions,
        invoices: nextInvoices,
        scheduleItems: nextSchedule,
      };
    });
    return { ok: true };
  }, []);

  // =========================================================
  // 4. BR-04: ATURAN SKIP, BATAS CUT-OFF (H-12 / H-24), & KREDIT PORSI
  // =========================================================

  const getSubscriptionSkipQuota = useCallback(
    (subscriptionId) => {
      const sub = state.subscriptions.find((s) => s.id === subscriptionId);
      if (!sub) return { max: 0, used: 0, remaining: 0 };

      // Kuota terpakai dihitung dari Skip Menunggu + Skip Disetujui.
      // Jika ditolak (Skip Ditolak), kuota otomatis kembali ke mahasiswa.
      const used = state.scheduleItems.filter(
        (item) =>
          item.subscriptionId === sub.id &&
          (item.status === 'Skip Menunggu' || item.status === 'Skip Disetujui')
      ).length;

      return {
        max: sub.maxSkipQuota,
        used,
        remaining: Math.max(0, sub.maxSkipQuota - used),
      };
    },
    [state.scheduleItems, state.subscriptions]
  );

  const studentSkipQuota = useMemo(() => {
    if (!activeStudentSubscription) return { max: 0, used: 0, remaining: 0 };
    return getSubscriptionSkipQuota(activeStudentSubscription.id);
  }, [activeStudentSubscription, getSubscriptionSkipQuota]);

  const getSlotSkipEligibility = useCallback(
    (scheduleItem) => {
      if (!scheduleItem) {
        return {
          canSkip: false,
          reasonCode: 'INVALID',
          lockLabel: 'Jadwal tidak valid',
          hoursUntilSlot: 0,
          cutoffHours: 12,
        };
      }

      const catering = getCateringById(scheduleItem.cateringId);
      const cutoffHours = catering?.cutoffHours || 12;
      const nowMs = new Date(state.simulatedNow).getTime();
      const slotMs = new Date(`${scheduleItem.date}T${scheduleItem.slotTime}:00+07:00`).getTime();
      const hoursUntilSlot = (slotMs - nowMs) / (1000 * 60 * 60);

      if (scheduleItem.status !== 'Terjadwal') {
        return {
          canSkip: false,
          reasonCode: 'STATUS_FINALISED',
          lockLabel: scheduleItem.status,
          hoursUntilSlot,
          cutoffHours,
        };
      }

      if (hoursUntilSlot < cutoffHours) {
        return {
          canSkip: false,
          reasonCode: 'CUTOFF_PASSED',
          lockLabel: `Lewat batas H-${cutoffHours} jam`,
          hoursUntilSlot,
          cutoffHours,
        };
      }

      const quota = getSubscriptionSkipQuota(scheduleItem.subscriptionId);
      if (quota.remaining <= 0) {
        return {
          canSkip: false,
          reasonCode: 'QUOTA_EXHAUSTED',
          lockLabel: `Jatah skip habis (${quota.used}/${quota.max})`,
          hoursUntilSlot,
          cutoffHours,
        };
      }

      return {
        canSkip: true,
        reasonCode: 'ELIGIBLE',
        lockLabel: '',
        hoursUntilSlot,
        cutoffHours,
      };
    },
    [getCateringById, getSubscriptionSkipQuota, state.simulatedNow]
  );

  // Jadwal makan lengkap milik mahasiswa aktif, diperkaya detail menu & kelayakan skip
  const studentSchedule = useMemo(() => {
    if (!activeStudentSubscription) return [];
    const catering = getCateringById(activeStudentSubscription.cateringId);
    const variant = catering?.variants.find((v) => v.id === activeStudentSubscription.variantId);

    return state.scheduleItems
      .filter((item) => item.subscriptionId === activeStudentSubscription.id)
      .sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return (SLOT_ORDER[a.slotId] || 99) - (SLOT_ORDER[b.slotId] || 99);
      })
      .map((item) => {
        const dayName = getDayNameIndo(item.date);
        const menuEntry = variant?.sampleMenu?.find((m) => m.day === dayName);
        const menuText =
          menuEntry?.menu ||
          `Menu Harian ${variant?.name || 'Pilihan'} (${dayName})`;
        const skipCheck = getSlotSkipEligibility(item);

        return {
          ...item,
          cateringName: activeStudentSubscription.cateringName,
          variantName: activeStudentSubscription.variantName,
          preferences: activeStudentSubscription.preferences,
          menuText,
          dayName,
          skipEligibility: skipCheck,
        };
      });
  }, [activeStudentSubscription, getCateringById, getSlotSkipEligibility, state.scheduleItems]);

  // Mahasiswa mengajukan skip: status menjadi "Skip Menunggu", angka produksi katering TIDAK berkurang (BR-04)
  const requestSkipSlot = useCallback(
    (scheduleItemId, reason = '') => {
      const targetItem = state.scheduleItems.find((item) => item.id === scheduleItemId);
      const eligibility = getSlotSkipEligibility(targetItem);

      if (!eligibility.canSkip) {
        return { ok: false, error: eligibility.lockLabel || 'Slot tidak dapat di-skip.' };
      }

      const cleanReason = reason.trim() || 'Ada agenda kampus di luar kos';

      setState((prev) => ({
        ...prev,
        scheduleItems: prev.scheduleItems.map((item) =>
          item.id === scheduleItemId
            ? {
                ...item,
                status: 'Skip Menunggu',
                skipReason: cleanReason,
                skipRequestedAt: prev.simulatedNow,
              }
            : item
        ),
      }));

      return { ok: true };
    },
    [getSlotSkipEligibility, state.scheduleItems]
  );

  // Daftar pengajuan skip untuk Catering Console (Dapur Mbak Rina)
  const managedSkipRequests = useMemo(() => {
    const subMap = Object.fromEntries(state.subscriptions.map((s) => [s.id, s]));

    return state.scheduleItems
      .filter(
        (item) =>
          item.cateringId === MANAGED_CATERING_ID &&
          (item.status === 'Skip Menunggu' ||
            item.status === 'Skip Disetujui' ||
            item.status === 'Skip Ditolak') &&
          subMap[item.subscriptionId]?.status === 'Aktif'
      )
      .map((item) => {
        const sub = subMap[item.subscriptionId];
        return {
          ...item,
          customerName: sub?.customerName || 'Mahasiswa',
          customerPhone: sub?.customerPhone || '-',
          isCurrentStudent: Boolean(sub?.isCurrentStudent),
          variantName: sub?.variantName || '-',
          address: sub?.address || '-',
          periodLabel: sub?.periodLabel || '-',
        };
      })
      .sort((a, b) => {
        // Prioritaskan yang masih "Skip Menunggu" di atas
        const aPending = a.status === 'Skip Menunggu' ? 0 : 1;
        const bPending = b.status === 'Skip Menunggu' ? 0 : 1;
        if (aPending !== bPending) return aPending - bPending;
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return (SLOT_ORDER[a.slotId] || 99) - (SLOT_ORDER[b.slotId] || 99);
      });
  }, [state.scheduleItems, state.subscriptions]);

  const pendingSkipRequests = useMemo(
    () => managedSkipRequests.filter((item) => item.status === 'Skip Menunggu'),
    [managedSkipRequests]
  );

  // Admin Katering klik Setujui:
  // -> status "Skip Disetujui", Produksi berkurang 1, hilang dari Daftar Antar, & +1 Kredit Porsi (BR-04)
  const approveSkipRequest = useCallback(
    (scheduleItemId) => {
      const existingTarget = state.scheduleItems.find(
        (item) => item.id === scheduleItemId && item.status === 'Skip Menunggu'
      );
      if (!existingTarget) {
        return { ok: false, error: 'Permintaan skip tidak ditemukan atau sudah diproses.' };
      }

      setState((prev) => {
        const target = prev.scheduleItems.find(
          (item) => item.id === scheduleItemId && item.status === 'Skip Menunggu'
        );
        if (!target) return prev;

        const catering = prev.caterings.find((c) => c.id === target.cateringId);
        const nextScheduleItems = prev.scheduleItems.map((item) =>
          item.id === scheduleItemId
            ? {
                ...item,
                status: 'Skip Disetujui',
                skipResolvedAt: prev.simulatedNow,
              }
            : item
        );

        // Tambah +1 Kredit Porsi terikat pada pelanggan, katering, dan slot yang sama
        const existingCreditIdx = prev.portionCredits.findIndex(
          (crd) =>
            crd.customerId === target.customerId &&
            crd.cateringId === target.cateringId &&
            crd.slotId === target.slotId
        );

        const nextCredits = [...prev.portionCredits];
        if (existingCreditIdx >= 0) {
          const current = nextCredits[existingCreditIdx];
          nextCredits[existingCreditIdx] = {
            ...current,
            count: current.count + 1,
            valuePerPortion: target.unitPrice,
            updatedAt: prev.simulatedNow,
          };
        } else {
          nextCredits.push({
            id: `crd-${target.customerId}-${target.cateringId}-${target.slotId}`,
            customerId: target.customerId,
            cateringId: target.cateringId,
            cateringName: catering?.name || 'Mitra Katering',
            slotId: target.slotId,
            slotLabel: target.slotLabel,
            count: 1,
            valuePerPortion: target.unitPrice,
            updatedAt: prev.simulatedNow,
          });
        }

        return {
          ...prev,
          scheduleItems: nextScheduleItems,
          portionCredits: nextCredits,
        };
      });

      return { ok: true };
    },
    [state.scheduleItems]
  );

  // Admin Katering klik Tolak:
  // -> status "Skip Ditolak", Produksi tetap utuh, kuota skip mahasiswa otomatis kembali (BR-04)
  const rejectSkipRequest = useCallback(
    (scheduleItemId) => {
      const existingTarget = state.scheduleItems.find(
        (item) => item.id === scheduleItemId && item.status === 'Skip Menunggu'
      );
      if (!existingTarget) {
        return { ok: false, error: 'Permintaan skip tidak ditemukan atau sudah diproses.' };
      }

      setState((prev) => {
        const target = prev.scheduleItems.find(
          (item) => item.id === scheduleItemId && item.status === 'Skip Menunggu'
        );
        if (!target) return prev;

        return {
          ...prev,
          scheduleItems: prev.scheduleItems.map((item) =>
            item.id === scheduleItemId
              ? {
                  ...item,
                  status: 'Skip Ditolak',
                  skipResolvedAt: prev.simulatedNow,
                }
              : item
          ),
        };
      });

      return { ok: true };
    },
    [state.scheduleItems]
  );

  // =========================================================
  // 5. BR-05: KALKULASI PRODUKSI & BUKTI PENGANTARAN
  // =========================================================

  const getProductionSummary = useCallback(
    (dateStr = SIMULATED_TODAY, slotId = 'siang', cateringId = MANAGED_CATERING_ID) => {
      const activeSubMap = Object.fromEntries(
        state.subscriptions
          .filter((s) => s.cateringId === cateringId && s.status === 'Aktif')
          .map((s) => [s.id, s])
      );

      const matchingItems = state.scheduleItems.filter((item) => {
        if (item.cateringId !== cateringId) return false;
        if (item.date !== dateStr) return false;
        if (slotId !== 'all' && item.slotId !== slotId) return false;
        return Boolean(activeSubMap[item.subscriptionId]);
      });

      const activeCount = matchingItems.length;
      const approvedSkipItems = matchingItems.filter((item) => item.status === 'Skip Disetujui');
      const pendingSkipItems = matchingItems.filter((item) => item.status === 'Skip Menunggu');
      const approvedSkipCount = approvedSkipItems.length;
      const pendingSkipCount = pendingSkipItems.length;

      // Rumus inti BR-05: Total Porsi Masak = Langganan Aktif - Skip Disetujui
      const cookingItems = matchingItems.filter((item) => item.status !== 'Skip Disetujui');
      const totalCookCount = activeCount - approvedSkipCount;

      const variantCounts = {};
      const preferenceCounts = {
        'Tidak Pedas': 0,
        'Tanpa Sayur': 0,
        'Pisah Sambal': 0,
      };
      let withoutSpecialNoteCount = 0;

      const deliveries = cookingItems
        .map((item) => {
          const sub = activeSubMap[item.subscriptionId];
          const vName = sub?.variantName || 'Reguler';
          variantCounts[vName] = (variantCounts[vName] || 0) + 1;

          const prefs = sub?.preferences || [];
          if (prefs.length === 0) {
            withoutSpecialNoteCount += 1;
          } else {
            prefs.forEach((p) => {
              preferenceCounts[p] = (preferenceCounts[p] || 0) + 1;
            });
          }

          return {
            ...item,
            customerName: sub?.customerName || 'Mahasiswa',
            customerPhone: sub?.customerPhone || '-',
            isCurrentStudent: Boolean(sub?.isCurrentStudent),
            variantId: sub?.variantId || 'reguler',
            variantName: vName,
            preferences: prefs,
            address: sub?.address || '-',
            dropoffNote: sub?.dropoffNote || '-',
          };
        })
        .sort((a, b) => {
          // Tampilkan mahasiswa utama (Vito) paling atas agar mudah diuji saat demo, lalu urutkan status & slot
          if (a.isCurrentStudent !== b.isCurrentStudent) {
            return a.isCurrentStudent ? -1 : 1;
          }
          const aDone = a.status === 'Terkirim' ? 1 : 0;
          const bDone = b.status === 'Terkirim' ? 1 : 0;
          if (aDone !== bDone) return aDone - bDone;
          if (a.slotId !== b.slotId) {
            return (SLOT_ORDER[a.slotId] || 99) - (SLOT_ORDER[b.slotId] || 99);
          }
          return a.customerName.localeCompare(b.customerName);
        });

      const deliveredCount = deliveries.filter((d) => d.status === 'Terkirim').length;

      const variantBreakdown = Object.entries(variantCounts).map(([name, count]) => ({
        name,
        count,
      }));

      const preferenceBreakdown = Object.entries(preferenceCounts)
        .filter(([, count]) => count > 0)
        .map(([label, count]) => ({ label, count }));

      return {
        date: dateStr,
        slotId,
        activeCount,
        approvedSkipCount,
        pendingSkipCount,
        totalCookCount,
        deliveredCount,
        remainingDeliveryCount: Math.max(0, totalCookCount - deliveredCount),
        withoutSpecialNoteCount,
        variantBreakdown,
        preferenceBreakdown,
        deliveries,
      };
    },
    [state.scheduleItems, state.subscriptions]
  );

  // Tandai Terkirim dari Daftar Antar Katering -> status jadwal mahasiswa berubah menjadi "Terkirim" (BR-05)
  const markDeliveryDelivered = useCallback(
    (scheduleItemId) => {
      const existingTarget = state.scheduleItems.find((item) => item.id === scheduleItemId);
      if (!existingTarget || existingTarget.status === 'Skip Disetujui') {
        return { ok: false, error: 'Pengantaran tidak dapat diperbarui.' };
      }

      setState((prev) => {
        const target = prev.scheduleItems.find((item) => item.id === scheduleItemId);
        if (!target || target.status === 'Skip Disetujui') return prev;

        return {
          ...prev,
          scheduleItems: prev.scheduleItems.map((item) =>
            item.id === scheduleItemId
              ? {
                  ...item,
                  status: 'Terkirim',
                  deliveredAt: prev.simulatedNow,
                }
              : item
          ),
        };
      });

      return { ok: true };
    },
    [state.scheduleItems]
  );

  // =========================================================
  // 6. MANAJEMEN PAKET, CUT-OFF H-12/H-24, & MODEL FREEMIUM/PRO (BR-06)
  // =========================================================

  const updateCateringSlot = useCallback((cateringId, slotId, updates) => {
    const nextPrice =
      updates.price !== undefined ? Math.max(1000, Math.round(Number(updates.price) || 0)) : undefined;

    setState((prev) => ({
      ...prev,
      caterings: prev.caterings.map((cat) => {
        if (cat.id !== cateringId) return cat;
        return {
          ...cat,
          slots: cat.slots.map((slot) => {
            if (slot.id !== slotId) return slot;
            return {
              ...slot,
              ...(updates.time ? { time: updates.time } : {}),
              ...(nextPrice !== undefined ? { price: nextPrice } : {}),
              ...(updates.active !== undefined ? { active: Boolean(updates.active) } : {}),
            };
          }),
        };
      }),
    }));

    return { ok: true };
  }, []);

  const toggleCateringSlot = useCallback(
    (cateringId, slotId) => {
      const catering = getCateringById(cateringId);
      if (!catering) return { ok: false, error: 'Mitra katering tidak ditemukan.' };

      const targetSlot = catering.slots.find((s) => s.id === slotId);
      if (!targetSlot) return { ok: false, error: 'Slot makan tidak ditemukan.' };

      const activeSlotsCount = catering.slots.filter((s) => s.active).length;
      if (targetSlot.active && activeSlotsCount <= 1) {
        return {
          ok: false,
          error: 'Minimal 1 slot makan harus tetap aktif agar katering tampil di Eksplor.',
        };
      }

      return updateCateringSlot(cateringId, slotId, { active: !targetSlot.active });
    },
    [getCateringById, updateCateringSlot]
  );

  // Tambah atau edit varian paket katering (langsung tercermin di Eksplor Mahasiswa)
  const saveCateringVariant = useCallback((cateringId, variantPayload) => {
    const cleanName = (variantPayload?.name || '').trim();
    if (!cleanName) {
      return { ok: false, error: 'Nama varian paket wajib diisi.' };
    }

    const numericDelta = Math.round(Number(variantPayload?.priceDelta) || 0);
    const cleanDesc =
      (variantPayload?.description || '').trim() ||
      'Paket makan harian praktis dimasak segar setiap hari.';

    const defaultSampleMenu = [
      { day: 'Senin', menu: `${cleanName} — Ayam Bumbu Rempah, Sayur Segar, Lauk Pendamping` },
      { day: 'Selasa', menu: `${cleanName} — Olahan Ikan/Telur Harian, Tumis Sayur, Sambal` },
      { day: 'Rabu', menu: `${cleanName} — Sup/Soto Hangat Rumahan, Perkedel, Kerupuk` },
      { day: 'Kamis', menu: `${cleanName} — Ayam Panggang/Suwir, Buncis Wortel, Tahu/Tempe` },
      { day: 'Jumat', menu: `${cleanName} — Lauk Spesial Jumat, Sayur Daun, Sambal Terpisah` },
    ];

    setState((prev) => ({
      ...prev,
      caterings: prev.caterings.map((cat) => {
        if (cat.id !== cateringId) return cat;

        const exists = variantPayload.id && cat.variants.some((v) => v.id === variantPayload.id);
        if (exists) {
          return {
            ...cat,
            variants: cat.variants.map((v) =>
              v.id === variantPayload.id
                ? {
                    ...v,
                    name: cleanName,
                    priceDelta: numericDelta,
                    description: cleanDesc,
                    active: variantPayload.active ?? v.active,
                    sampleMenu:
                      Array.isArray(variantPayload.sampleMenu) &&
                      variantPayload.sampleMenu.length > 0
                        ? variantPayload.sampleMenu
                        : v.sampleMenu,
                  }
                : v
            ),
          };
        }

        const newVariant = {
          id: `var-${Date.now()}`,
          name: cleanName,
          priceDelta: numericDelta,
          active: true,
          description: cleanDesc,
          sampleMenu:
            Array.isArray(variantPayload.sampleMenu) && variantPayload.sampleMenu.length > 0
              ? variantPayload.sampleMenu
              : defaultSampleMenu,
        };

        return {
          ...cat,
          variants: [...cat.variants, newVariant],
        };
      }),
    }));

    return { ok: true };
  }, []);

  const toggleCateringVariant = useCallback(
    (cateringId, variantId) => {
      const catering = getCateringById(cateringId);
      if (!catering) return { ok: false, error: 'Mitra katering tidak ditemukan.' };

      const targetVariant = catering.variants.find((v) => v.id === variantId);
      if (!targetVariant) return { ok: false, error: 'Varian paket tidak ditemukan.' };

      const activeCount = catering.variants.filter((v) => v.active !== false).length;
      if (targetVariant.active !== false && activeCount <= 1) {
        return {
          ok: false,
          error: 'Minimal 1 varian paket harus tetap aktif.',
        };
      }

      setState((prev) => ({
        ...prev,
        caterings: prev.caterings.map((cat) => {
          if (cat.id !== cateringId) return cat;
          return {
            ...cat,
            variants: cat.variants.map((v) =>
              v.id === variantId ? { ...v, active: v.active === false } : v
            ),
          };
        }),
      }));

      return { ok: true };
    },
    [getCateringById]
  );

  // Ubah batas cut-off skip H-12 Jam atau H-24 Jam (BR-04)
  const updateCutoffHours = useCallback((hours, cateringId = MANAGED_CATERING_ID) => {
    const normalized = Number(hours) === 24 ? 24 : 12;
    setState((prev) => ({
      ...prev,
      caterings: prev.caterings.map((cat) =>
        cat.id === cateringId ? { ...cat, cutoffHours: normalized } : cat
      ),
    }));
    return { ok: true, cutoffHours: normalized };
  }, []);

  // Upgrade Paket Pro Rp99.000/bln via Modal QRIS Simulasi (BR-06)
  const upgradeToProViaQris = useCallback((cateringId = MANAGED_CATERING_ID) => {
    setState((prev) => {
      const target = prev.caterings.find((c) => c.id === cateringId);
      if (!target) return prev;

      const proInvoice = {
        id: `INV-PRO-${String(Math.floor(100 + Math.random() * 899))}`,
        customerId: cateringId,
        type: 'catering_pro_upgrade',
        cateringId: target.id,
        cateringName: target.name,
        title: 'Langganan SaaS Mitra PorsiKu Pro (1 Bulan)',
        subtotal: PRO_PLAN_PRICE,
        serviceFee: 0,
        creditDiscount: 0,
        totalPaid: PRO_PLAN_PRICE,
        paymentMethod: 'QRIS Simulasi',
        status: 'Lunas',
        paidAt: prev.simulatedNow,
        periodRange: '7 Des 2026 – 6 Jan 2027',
      };

      return {
        ...prev,
        caterings: prev.caterings.map((cat) =>
          cat.id === cateringId ? { ...cat, plan: 'pro' } : cat
        ),
        invoices: [proInvoice, ...prev.invoices],
      };
    });

    return { ok: true };
  }, []);

  // Toggle cepat Free / Pro pada menu Pengaturan untuk kebutuhan presentasi (BR-06)
  const setCateringPlan = useCallback((plan, cateringId = MANAGED_CATERING_ID) => {
    const normalized = plan === 'pro' ? 'pro' : 'free';
    setState((prev) => ({
      ...prev,
      caterings: prev.caterings.map((cat) =>
        cat.id === cateringId ? { ...cat, plan: normalized } : cat
      ),
    }));
    return { ok: true, plan: normalized };
  }, []);

  // =========================================================
  // 7. RINGKASAN METRIK OPERASIONAL & INVOICE MAHASISWA
  // =========================================================

  const studentInvoices = useMemo(
    () => state.invoices.filter((inv) => inv.customerId === state.studentProfile.id),
    [state.invoices, state.studentProfile.id]
  );

  const cateringDashboardStats = useMemo(() => {
    const activeCustomers = getCateringActiveCustomers(MANAGED_CATERING_ID);
    const todaySummary = getProductionSummary(SIMULATED_TODAY, 'all', MANAGED_CATERING_ID);
    const maxFree = managedCatering?.maxFreeCustomers || FREE_PLAN_MAX_CUSTOMERS;
    const isPro = managedCatering?.plan === 'pro';

    return {
      plan: managedCatering?.plan || 'free',
      isPro,
      cutoffHours: managedCatering?.cutoffHours || 12,
      activeCustomerCount: activeCustomers.length,
      maxFreeCustomers: maxFree,
      isQuotaFull: !isPro && activeCustomers.length >= maxFree,
      pendingSkipCount: pendingSkipRequests.length,
      todayTotalCookPortions: todaySummary.totalCookCount,
      todayDeliveredPortions: todaySummary.deliveredCount,
      dateOptions: [
        { id: 'today', date: SIMULATED_TODAY, shortLabel: 'Hari Ini', fullLabel: formatDateIndo(SIMULATED_TODAY) },
        { id: 'tomorrow', date: SIMULATED_TOMORROW, shortLabel: 'Besok', fullLabel: formatDateIndo(SIMULATED_TOMORROW) },
        { id: 'dayAfter', date: SIMULATED_DAY_AFTER, shortLabel: 'Lusa', fullLabel: formatDateIndo(SIMULATED_DAY_AFTER) },
      ],
    };
  }, [
    getCateringActiveCustomers,
    getProductionSummary,
    managedCatering,
    pendingSkipRequests.length,
  ]);

  const value = useMemo(
    () => ({
      // State dasar
      simulatedNow: state.simulatedNow,
      simulatedToday: SIMULATED_TODAY,
      simulatedTomorrow: SIMULATED_TOMORROW,
      simulatedDayAfter: SIMULATED_DAY_AFTER,
      activeRole: state.activeRole,
      studentTab: state.studentTab,
      cateringTab: state.cateringTab,
      studentProfile: state.studentProfile,
      caterings: state.caterings,
      subscriptions: state.subscriptions,
      scheduleItems: state.scheduleItems,
      portionCredits: state.portionCredits,
      invoices: state.invoices,

      // Navigasi & kontrol demo
      setActiveRole,
      setStudentTab,
      setCateringTab,
      resetDemo,

      // Data terkomputasi sisi Mahasiswa
      activeStudentSubscription,
      studentSchedule,
      studentSkipQuota,
      studentPortionCredits,
      studentInvoices,

      // Aksi & helper sisi Mahasiswa
      getCateringById,
      canSubscribeToCatering,
      calculateCheckoutQuote,
      checkoutSubscription,
      finishSubscriptionPeriod,
      getSubscriptionSkipQuota,
      getSlotSkipEligibility,
      requestSkipSlot,
      updateStudentProfile,

      // Data terkomputasi sisi Katering (Dapur Mbak Rina)
      managedCatering,
      cateringDashboardStats,
      managedSkipRequests,
      pendingSkipRequests,
      getCateringActiveCustomers,
      getCateringActiveCustomerCount,
      getProductionSummary,

      // Aksi sisi Katering
      approveSkipRequest,
      rejectSkipRequest,
      markDeliveryDelivered,
      updateCateringSlot,
      toggleCateringSlot,
      saveCateringVariant,
      toggleCateringVariant,
      updateCutoffHours,
      upgradeToProViaQris,
      setCateringPlan,
    }),
    [
      state.simulatedNow,
      state.activeRole,
      state.studentTab,
      state.cateringTab,
      state.studentProfile,
      state.caterings,
      state.subscriptions,
      state.scheduleItems,
      state.portionCredits,
      state.invoices,
      setActiveRole,
      setStudentTab,
      setCateringTab,
      resetDemo,
      activeStudentSubscription,
      studentSchedule,
      studentSkipQuota,
      studentPortionCredits,
      studentInvoices,
      getCateringById,
      canSubscribeToCatering,
      calculateCheckoutQuote,
      checkoutSubscription,
      finishSubscriptionPeriod,
      getSubscriptionSkipQuota,
      getSlotSkipEligibility,
      requestSkipSlot,
      updateStudentProfile,
      managedCatering,
      cateringDashboardStats,
      managedSkipRequests,
      pendingSkipRequests,
      getCateringActiveCustomers,
      getCateringActiveCustomerCount,
      getProductionSummary,
      approveSkipRequest,
      rejectSkipRequest,
      markDeliveryDelivered,
      updateCateringSlot,
      toggleCateringSlot,
      saveCateringVariant,
      toggleCateringVariant,
      updateCutoffHours,
      upgradeToProViaQris,
      setCateringPlan,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp wajib digunakan di dalam AppProvider.');
  }
  return ctx;
}

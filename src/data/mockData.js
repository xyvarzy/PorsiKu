// Data awal & konstanta aturan bisnis PorsiKu (v2.0)
// Seluruh entitas bersifat fiktif untuk keperluan prototipe area UNDIP Tembalang & Banyumanik.

export const STORAGE_KEY = 'porsiku_prototype_state_v2';

// Waktu simulasi konsisten: Senin, 7 Desember 2026 pukul 08:00 WIB
// Dipilih hari Senin pukul 08:00 WIB agar:
// 1. Hari Ini (Senin), Besok (Selasa), dan Lusa (Rabu) semuanya hari operasional aktif.
// 2. Slot Hari Ini (07:00 = -1j, 12:00 = +4j, 18:00 = +10j) terkunci pada batas H-12 jam.
// 3. Slot Besok Pagi (07:00 = +23j) terbuka pada H-12 jam, dan langsung terkunci saat katering mengubah cut-off ke H-24 jam.
export const SIMULATED_NOW_ISO = '2026-12-07T08:00:00+07:00';
export const SIMULATED_TODAY = '2026-12-07';
export const SIMULATED_TOMORROW = '2026-12-08';
export const SIMULATED_DAY_AFTER = '2026-12-09';

export const MANAGED_CATERING_ID = 'catering-1';
export const SERVICE_FEE = 2000; // Biaya layanan aplikasi Rp2.000 (BR-03)
export const PRO_PLAN_PRICE = 99000; // Paket Pro Rp99.000/bulan (BR-06)
export const FREE_PLAN_MAX_CUSTOMERS = 15; // Kuota maksimal paket Free (BR-06)

export const PREFERENCE_OPTIONS = ['Tidak Pedas', 'Tanpa Sayur', 'Pisah Sambal'];

export const PERIOD_OPTIONS = [
  {
    id: 'mingguan',
    label: 'Mingguan',
    activeDays: 5,
    maxSkip: 2,
    description: '5 hari makan aktif · Maks. 2x skip',
  },
  {
    id: 'bulanan',
    label: 'Bulanan',
    activeDays: 20,
    maxSkip: 5,
    description: '20 hari makan aktif · Maks. 5x skip',
  },
];

const INDONESIAN_DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const INDONESIAN_MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

export function formatRupiah(amount, { showPlus = false } = {}) {
  const numeric = Number(amount) || 0;
  const absFormatted = Math.abs(numeric).toLocaleString('id-ID');
  if (numeric < 0) return `-Rp${absFormatted}`;
  if (numeric > 0 && showPlus) return `+Rp${absFormatted}`;
  return `Rp${absFormatted}`;
}

export function parseLocalDate(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0);
}

export function toDateString(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateIndo(dateStr, { includeDay = true, includeRelative = false } = {}) {
  if (!dateStr) return '-';
  const d = parseLocalDate(dateStr);
  const dayName = INDONESIAN_DAYS[d.getDay()];
  const dayNum = d.getDate();
  const monthName = INDONESIAN_MONTHS_SHORT[d.getMonth()];
  const year = d.getFullYear();
  const base = includeDay ? `${dayName}, ${dayNum} ${monthName} ${year}` : `${dayNum} ${monthName} ${year}`;

  if (!includeRelative) return base;
  if (dateStr === SIMULATED_TODAY) return `Hari Ini · ${base}`;
  if (dateStr === SIMULATED_TOMORROW) return `Besok · ${base}`;
  if (dateStr === SIMULATED_DAY_AFTER) return `Lusa · ${base}`;
  return base;
}

export function getDayNameIndo(dateStr) {
  return INDONESIAN_DAYS[parseLocalDate(dateStr).getDay()];
}

// Generator tanggal aktif yang otomatis melewati hari libur mitra katering (BR-02)
export function generateOperationalDates(startDateStr, count, operationalDays = [1, 2, 3, 4, 5, 6]) {
  const allowedDays = Array.isArray(operationalDays) && operationalDays.length > 0
    ? operationalDays
    : [1, 2, 3, 4, 5, 6];
  const dates = [];
  const cursor = parseLocalDate(startDateStr);
  let safety = 0;

  while (dates.length < count && safety < 120) {
    if (allowedDays.includes(cursor.getDay())) {
      dates.push(toDateString(cursor));
    }
    cursor.setDate(cursor.getDate() + 1);
    safety += 1;
  }
  return dates;
}

export function getCateringPriceRange(catering) {
  const activeSlots = (catering?.slots || []).filter((s) => s.active);
  const activeVariants = (catering?.variants || []).filter((v) => v.active !== false);

  if (activeSlots.length === 0) {
    return { min: 0, max: 0, label: 'Slot belum aktif' };
  }

  const prices = [];
  activeSlots.forEach((slot) => {
    if (activeVariants.length === 0) {
      prices.push(slot.price);
    } else {
      activeVariants.forEach((variant) => {
        prices.push(Math.max(0, slot.price + (variant.priceDelta || 0)));
      });
    }
  });

  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return {
    min,
    max,
    label: min === max ? `${formatRupiah(min)}/porsi` : `${formatRupiah(min)} – ${formatRupiah(max)}/porsi`,
  };
}

export const DEFAULT_MENU_IMAGE = '/images/menus/rina-reguler.webp';

// Mapping gambar ilustrasi per varian / mitra (aman terhadap state lama di localStorage)
const VARIANT_IMAGE_FALLBACKS = {
  reguler: {
    src: '/images/menus/rina-reguler.webp',
    alt: 'Contoh penyajian paket Reguler: nasi putih, ayam bakar kecap, tempe goreng, sayur asem, dan sambal',
  },
  hemat: {
    src: '/images/menus/rina-hemat.webp',
    alt: 'Contoh penyajian paket Hemat Anak Kos: nasi putih, telur balado, oseng kacang panjang tempe, dan kerupuk',
  },
  protein: {
    src: '/images/menus/rina-protein.webp',
    alt: 'Contoh penyajian paket Tinggi Protein: nasi putih, dada ayam panggang rempah, telur rebus, brokoli dan wortel kukus',
  },
  'bento-reguler': {
    src: '/images/menus/bento-kos.webp',
    alt: 'Contoh penyajian Bento Harian: nasi wijen, chicken katsu dan teriyaki, salad kol wortel, serta tamagoyaki',
  },
  'bento-spesial': {
    src: '/images/menus/bento-kos.webp',
    alt: 'Contoh penyajian Bento Spesial Double Lauk: nasi wijen, katsu dan teriyaki lengkap dengan salad segar',
  },
  'sehat-seimbang': {
    src: '/images/menus/warung-sehat.webp',
    alt: 'Contoh penyajian Warung Sehat: nasi merah, ayam panggang serai, urap sayur segar, dan potongan pepaya',
  },
  'ekstra-serat': {
    src: '/images/menus/warung-sehat.webp',
    alt: 'Contoh penyajian paket Ekstra Protein dan Serat: nasi merah, olahan ayam rendah minyak, sayur kukus, dan buah',
  },
  'rames-bunda': {
    src: '/images/menus/dapur-bunda.webp',
    alt: 'Contoh penyajian Rames Rumahan: nasi putih, ayam goreng kalasan, tahu tempe, tumis sayur, dan sambal kentang',
  },
  'komplit-bunda': {
    src: '/images/menus/dapur-bunda.webp',
    alt: 'Contoh penyajian Lauk Komplit Bunda: nasi rames porsi penuh dengan ayam kalasan, tahu tempe, dan sayur rumahan',
  },
};

const CATERING_IMAGE_FALLBACKS = {
  'catering-1': {
    src: '/images/menus/rina-reguler.webp',
    alt: 'Hidangan rumahan Dapur Mbak Rina: ayam bakar kecap, tempe goreng, sayur asem, dan sambal',
    rating: 4.9,
  },
  'catering-2': {
    src: '/images/menus/bento-kos.webp',
    alt: 'Kotak Bento Kos Undip: chicken katsu, chicken teriyaki, salad kol wortel, dan tamagoyaki',
    rating: 4.8,
  },
  'catering-3': {
    src: '/images/menus/warung-sehat.webp',
    alt: 'Menu sehat Warung Sehat Bulusan: nasi merah, ayam panggang serai, urap sayur, dan pepaya',
    rating: 4.8,
  },
  'catering-4': {
    src: '/images/menus/dapur-bunda.webp',
    alt: 'Nasi rames Dapur Bunda Banyumanik: ayam goreng kalasan, tahu tempe, sayur, dan sambal kentang',
    rating: 4.7,
  },
};

export function getCateringDisplayMeta(catering) {
  const fallback = CATERING_IMAGE_FALLBACKS[catering?.id] || CATERING_IMAGE_FALLBACKS['catering-1'];
  return {
    image: catering?.image || fallback.src,
    imageAlt: catering?.imageAlt || fallback.alt,
    rating: catering?.rating ?? fallback.rating,
  };
}

export function getVariantImageMeta(cateringId, variant) {
  if (variant?.imageUrl) {
    return {
      src: variant.imageUrl,
      alt: variant.imageAlt || `Ilustrasi contoh menu varian ${variant.name}`,
    };
  }
  if (variant?.id && VARIANT_IMAGE_FALLBACKS[variant.id]) {
    return VARIANT_IMAGE_FALLBACKS[variant.id];
  }
  if (cateringId && CATERING_IMAGE_FALLBACKS[cateringId]) {
    return CATERING_IMAGE_FALLBACKS[cateringId];
  }
  return {
    src: DEFAULT_MENU_IMAGE,
    alt: `Ilustrasi contoh menu ${variant?.name || 'katering PorsiKu'}`,
  };
}

export const INITIAL_STUDENT_PROFILE = {
  id: 'cust-vito',
  name: 'Vito Pratama',
  nim: '24060122130042',
  campus: 'Mahasiswa UNDIP · Fakultas Sains & Matematika',
  phone: '0812-8490-3321',
  savedAddress: 'Kos Putra Cemara, Jl. Banjarsari Selatan No. 18, Tembalang',
  savedDropoffNote: 'Titip di rak makan dekat tangga lantai 1',
};

export const INITIAL_CATERINGS = [
  {
    id: 'catering-1',
    name: 'Dapur Mbak Rina',
    isManagedPartner: true,
    area: 'Tembalang',
    rating: 4.9,
    image: '/images/menus/rina-reguler.webp',
    imageAlt: 'Hidangan rumahan Dapur Mbak Rina: ayam bakar kecap, tempe goreng, sayur asem, dan sambal',
    address: 'Jl. Sirojudin Gang Mangga No. 12, Tembalang',
    operationalDays: [1, 2, 3, 4, 5, 6],
    operationalLabel: 'Senin–Sabtu (Minggu libur)',
    tagline: 'Masakan rumahan Jawa segar tanpa pengawet, diantar hangat tepat jam makan ke kos area Tembalang.',
    plan: 'free',
    maxFreeCustomers: FREE_PLAN_MAX_CUSTOMERS,
    cutoffHours: 12,
    slots: [
      { id: 'pagi', label: 'Pagi', time: '07:00', price: 13000, active: true },
      { id: 'siang', label: 'Siang', time: '12:00', price: 15000, active: true },
      { id: 'malam', label: 'Malam', time: '18:00', price: 15000, active: true },
    ],
    variants: [
      {
        id: 'reguler',
        name: 'Reguler',
        priceDelta: 0,
        active: true,
        imageUrl: '/images/menus/rina-reguler.webp',
        imageAlt:
          'Contoh penyajian paket Reguler: nasi putih, ayam bakar kecap, tempe goreng, sayur asem, dan sambal',
        description: 'Nasi putih hangat, lauk utama harian, sayur segar, lauk pendamping, dan sambal terpisah.',
        sampleMenu: [
          { day: 'Senin', menu: 'Ayam Bakar Kecap, Sayur Asem Segar, Tempe Goreng, Sambal Terasi' },
          { day: 'Selasa', menu: 'Ikan Dori Crispy Asam Manis, Capcay Kuah, Tahu Bacem' },
          { day: 'Rabu', menu: 'Soto Ayam Lamongan Koya, Telur Rebus, Perkedel Kentang' },
          { day: 'Kamis', menu: 'Ayam Suwir Kemangi, Tumis Buncis Wortel, Bakwan Jagung' },
          { day: 'Jumat', menu: 'Rendang Daging Sapi Rumahan, Daun Singkong Rebus, Sambal Hijau' },
        ],
      },
      {
        id: 'hemat',
        name: 'Hemat Anak Kos',
        priceDelta: -2000,
        active: true,
        imageUrl: '/images/menus/rina-hemat.webp',
        imageAlt:
          'Contoh penyajian paket Hemat Anak Kos: nasi putih, telur balado, oseng kacang panjang tempe, dan kerupuk',
        description: 'Porsi pas ramah kantong mahasiswa dengan variasi telur, ayam potong kos, tempe/tahu, dan sayur.',
        sampleMenu: [
          { day: 'Senin', menu: 'Telur Balado Utuh, Oseng Kacang Panjang Tempe, Kerupuk' },
          { day: 'Selasa', menu: 'Ayam Goreng Lengkuas, Sayur Sop Bening, Sambal Bawang' },
          { day: 'Rabu', menu: 'Telur Dadar Padang Tebal, Orek Tempe Basah, Tumis Sawi' },
          { day: 'Kamis', menu: 'Rolade Ayam Rumahan, Bihun Goreng Sayur, Saus Sambal' },
          { day: 'Jumat', menu: 'Tongkol Suwir Bumbu Kuning, Sayur Bayam Jagung, Tahu Goreng' },
        ],
      },
      {
        id: 'protein',
        name: 'Tinggi Protein',
        priceDelta: 3000,
        active: true,
        imageUrl: '/images/menus/rina-protein.webp',
        imageAlt:
          'Contoh penyajian paket Tinggi Protein: nasi putih, dada ayam panggang rempah, telur rebus, brokoli dan wortel kukus',
        description: 'Porsi ekstra lauk hewani (dada ayam/ikan/telur) dengan olahan rendah minyak untuk mahasiswa aktif.',
        sampleMenu: [
          { day: 'Senin', menu: 'Dada Ayam Panggang Rempah, Telur Rebus, Brokoli Wortel Kukus' },
          { day: 'Selasa', menu: 'Fillet Ikan Patin Kukus Jahe, Tahu Putih Panggang, Tumis Pokcoy' },
          { day: 'Rabu', menu: 'Dada Ayam Suwir Tanpa Santan, Putih Telur Kukus, Buncis Rebus' },
          { day: 'Kamis', menu: 'Sapi Lada Hitam Less Oil, Tempe Marinasi Panggang, Jagung Manis' },
          { day: 'Jumat', menu: 'Ayam Bakar Madu Tanpa Kulit, Telur Ceplok Air, Lalapan Segar' },
        ],
      },
    ],
  },
  {
    id: 'catering-2',
    name: 'Bento Kos Undip',
    isManagedPartner: false,
    area: 'Tembalang',
    rating: 4.8,
    image: '/images/menus/bento-kos.webp',
    imageAlt: 'Kotak Bento Kos Undip: chicken katsu, chicken teriyaki, salad kol wortel, dan tamagoyaki',
    address: 'Jl. Gondang Timur IV No. 7, Tembalang',
    operationalDays: [1, 2, 3, 4, 5, 6],
    operationalLabel: 'Senin–Sabtu (Minggu libur)',
    tagline: 'Kotak makan praktis ala bento Jepang-Lokal dengan porsi terukur dan kemasan rapi anti tumpah.',
    plan: 'pro',
    maxFreeCustomers: FREE_PLAN_MAX_CUSTOMERS,
    cutoffHours: 12,
    slots: [
      { id: 'pagi', label: 'Pagi', time: '07:00', price: 14000, active: true },
      { id: 'siang', label: 'Siang', time: '12:00', price: 16000, active: true },
      { id: 'malam', label: 'Malam', time: '18:00', price: 16000, active: true },
    ],
    variants: [
      {
        id: 'bento-reguler',
        name: 'Bento Harian',
        priceDelta: 0,
        active: true,
        description: 'Nasi pulen wijen, lauk goreng crispy/teriyaki, salad kol wortel, dan saus khas bento.',
        sampleMenu: [
          { day: 'Senin', menu: 'Chicken Teriyaki, Salad Kol Mayo, Tamagoyaki Potong' },
          { day: 'Selasa', menu: 'Chicken Karage Crispy, Tumis Jagung Buncis, Saus Mentai Ringan' },
          { day: 'Rabu', menu: 'Beef Yakiniku Iris, Tofu Goreng Tepung, Salad Segar' },
          { day: 'Kamis', menu: 'Fish Katsu Saus Tartar, Edamame Rebus, Sup Miso Cup' },
          { day: 'Jumat', menu: 'Chicken Nanban Asam Manis, Kentang Wedges, Salad Wijen' },
        ],
      },
      {
        id: 'bento-spesial',
        name: 'Bento Spesial Double Lauk',
        priceDelta: 2000,
        active: true,
        description: 'Kombinasi dua lauk utama bento (ayam + olahan udang/sapi) dengan porsi nasi penuh.',
        sampleMenu: [
          { day: 'Senin', menu: 'Chicken Katsu + Ebi Furai, Salad Mayo, Saus Tonkatsu' },
          { day: 'Selasa', menu: 'Beef Teriyaki + Gyoza Ayam Kukus, Tumis Sayur Mentega' },
          { day: 'Rabu', menu: 'Chicken Spicy Wings + Egg Roll, Salad Kol Ungu' },
          { day: 'Kamis', menu: 'Dori Katsu + Sosis Sapi Panggang, Jagung Manis Susu' },
          { day: 'Jumat', menu: 'Yakiniku Sapi + Karage Ayam, Sup Rumput Laut' },
        ],
      },
    ],
  },
  {
    id: 'catering-3',
    name: 'Warung Sehat Bulusan',
    isManagedPartner: false,
    area: 'Tembalang',
    rating: 4.8,
    image: '/images/menus/warung-sehat.webp',
    imageAlt: 'Menu sehat Warung Sehat Bulusan: nasi merah, ayam panggang serai, urap sayur, dan pepaya',
    address: 'Jl. Bulusan Selatan Raya No. 23, Tembalang',
    operationalDays: [1, 2, 3, 4, 5],
    operationalLabel: 'Senin–Jumat (Sabtu–Minggu libur)',
    tagline: 'Menu seimbang rendah minyak dengan beras merah/putih pilihan untuk fokus kuliah Senin sampai Jumat.',
    plan: 'pro',
    maxFreeCustomers: FREE_PLAN_MAX_CUSTOMERS,
    cutoffHours: 12,
    slots: [
      { id: 'pagi', label: 'Pagi', time: '07:00', price: 15000, active: true },
      { id: 'siang', label: 'Siang', time: '12:00', price: 16000, active: true },
      { id: 'malam', label: 'Malam', time: '18:00', price: 16000, active: false },
    ],
    variants: [
      {
        id: 'sehat-seimbang',
        name: 'Sehat Seimbang',
        priceDelta: 0,
        active: true,
        description: 'Pilihan nasi putih/merah, protein kukus atau panggang, sayur rebus segar, dan buah potong.',
        sampleMenu: [
          { day: 'Senin', menu: 'Nasi Merah, Ayam Kukus Serai, Urap Sayur Segar, Pepaya Potong' },
          { day: 'Selasa', menu: 'Nasi Putih, Pepes Ikan Kembung, Sayur Bening Bayam, Pisang' },
          { day: 'Rabu', menu: 'Nasi Merah, Empal Ayam Panggang, Pecel Sayur Bumbu Sangrai' },
          { day: 'Kamis', menu: 'Nasi Putih, Sup Ayam Jamur Kuping, Perkedel Tahu Panggang' },
          { day: 'Jumat', menu: 'Nasi Merah, Ikan Nila Bakar Kecap, Cah Kangkung Bawang Putih' },
        ],
      },
      {
        id: 'ekstra-serat',
        name: 'Ekstra Protein & Serat',
        priceDelta: 1000,
        active: true,
        description: 'Tambahan telur rebus/tahu kukus dan porsi sayur ganda tanpa gorengan.',
        sampleMenu: [
          { day: 'Senin', menu: 'Dada Ayam Grill Lemon, Telur Rebus, Double Brokoli & Wortel' },
          { day: 'Selasa', menu: 'Ikan Dori Panggang Herbs, Tempe Kukus, Tumis Buncis Jamur' },
          { day: 'Rabu', menu: 'Ayam Suwir Jeruk Nipis, Tahu Kukus, Sayur Asam Segar' },
          { day: 'Kamis', menu: 'Semur Daging Tanpa Santan, Telur Pindang, Rebusan Labu Siam' },
          { day: 'Jumat', menu: 'Fillet Ayam Bumbu Bali Panggang, Edamame, Salad Timun Tomat' },
        ],
      },
    ],
  },
  {
    id: 'catering-4',
    name: 'Dapur Bunda Banyumanik',
    isManagedPartner: false,
    area: 'Banyumanik',
    rating: 4.7,
    image: '/images/menus/dapur-bunda.webp',
    imageAlt: 'Nasi rames Dapur Bunda Banyumanik: ayam goreng kalasan, tahu tempe, sayur, dan sambal kentang',
    address: 'Jl. Karangrejo Raya No. 41, Banyumanik',
    operationalDays: [1, 2, 3, 4, 5, 6],
    operationalLabel: 'Senin–Sabtu (Minggu libur)',
    tagline: 'Spesialis makan siang dan makan malam porsi kenyang khas rumahan untuk kos area Banyumanik & Pedalangan.',
    plan: 'free',
    maxFreeCustomers: FREE_PLAN_MAX_CUSTOMERS,
    cutoffHours: 12,
    slots: [
      { id: 'pagi', label: 'Pagi', time: '07:00', price: 13000, active: false },
      { id: 'siang', label: 'Siang', time: '12:00', price: 14000, active: true },
      { id: 'malam', label: 'Malam', time: '18:00', price: 15000, active: true },
    ],
    variants: [
      {
        id: 'rames-bunda',
        name: 'Rames Rumahan',
        priceDelta: 0,
        active: true,
        description: 'Porsi nasi rames rumahan lengkap dengan lauk harian, sayur kuah/tumis, dan kerupuk.',
        sampleMenu: [
          { day: 'Senin', menu: 'Ayam Goreng Kalasan, Sayur Lodeh Terong, Sambal Goreng Kentang' },
          { day: 'Selasa', menu: 'Lele Goreng Renyah, Tumis Kangkung, Tahu Goreng, Sambal Tomat' },
          { day: 'Rabu', menu: 'Telur Ceplok Bumbu Kecap, Sup Kimlo Rumahan, Tempe Mendoan' },
          { day: 'Kamis', menu: 'Ayam Bumbu Rujak, Oseng Buncis Tempe, Kerupuk Udang' },
          { day: 'Jumat', menu: 'Mangut Ikan Asap Ringan, Bayam Rebus, Bakwan Sayur' },
        ],
      },
      {
        id: 'komplit-bunda',
        name: 'Lauk Komplit Bunda',
        priceDelta: 1000,
        active: true,
        description: 'Porsi nasi tambah + lauk pendamping ekstra untuk makan malam kenyang selesai kuliah.',
        sampleMenu: [
          { day: 'Senin', menu: 'Ayam Bakar Bumbu Rujak + Telur Dadar Iris, Sayur Sop, Sambal' },
          { day: 'Selasa', menu: 'Nila Goreng + Tempe Bacem, Sayur Asem Jawa, Lalapan' },
          { day: 'Rabu', menu: 'Bola Daging Sapi Saus Tiram + Tahu Isi, Capcay Goreng' },
          { day: 'Kamis', menu: 'Ayam Goreng Mentega + Perkedel Jagung, Bihun Kuah Kaldu' },
          { day: 'Jumat', menu: 'Empal Suwir Manis + Telur Balado Sebelah, Tumis Labu Siam' },
        ],
      },
    ],
  },
];

// 14 Pelanggan dummy aktif di Dapur Mbak Rina (kuota awal 14/15 pada Paket Free — §4.1 & §4.2)
const DUMMY_CUSTOMERS_SEED = [
  {
    id: 'sub-001',
    customerId: 'cust-01',
    customerName: 'Rizky Saputra',
    customerPhone: '0813-2501-1140',
    period: 'bulanan',
    slotIds: ['siang', 'malam'],
    variantId: 'reguler',
    preferences: ['Tidak Pedas'],
    address: 'Kos Putra Melati, Jl. Gondang Raya No. 14, Tembalang',
    dropoffNote: 'Titip di meja depan kamar B2',
  },
  {
    id: 'sub-002',
    customerId: 'cust-02',
    customerName: 'Aulia Rahma',
    customerPhone: '0857-4012-8891',
    period: 'bulanan',
    slotIds: ['pagi', 'siang'],
    variantId: 'hemat',
    preferences: ['Pisah Sambal'],
    address: 'Kos Putri Sirojudin, Jl. Sirojudin No. 29, Tembalang',
    dropoffNote: 'Gantung di cantolan pagar nomor 7',
  },
  {
    id: 'sub-003',
    customerId: 'cust-03',
    customerName: 'Nadia Putri',
    customerPhone: '0812-2790-4410',
    period: 'mingguan',
    slotIds: ['siang', 'malam'],
    variantId: 'protein',
    preferences: ['Tidak Pedas', 'Pisah Sambal'],
    address: 'Kos Putri Sirojudin, Jl. Sirojudin No. 31, Tembalang',
    dropoffNote: 'Titip rak paket dekat ruang tamu kos',
  },
  {
    id: 'sub-004',
    customerId: 'cust-04',
    customerName: 'Bagas Pramudya',
    customerPhone: '0821-3389-0192',
    period: 'bulanan',
    slotIds: ['pagi', 'siang', 'malam'],
    variantId: 'protein',
    preferences: [],
    address: 'Wisma Baskoro, Jl. Baskoro Raya No. 8, Tembalang',
    dropoffNote: 'Titip meja penjaga kos lantai dasar',
  },
  {
    id: 'sub-005',
    customerId: 'cust-05',
    customerName: 'Farhan Maulana',
    customerPhone: '0813-9088-2214',
    period: 'mingguan',
    slotIds: ['siang'],
    variantId: 'hemat',
    preferences: ['Tanpa Sayur'],
    address: 'Kos Putra Melati, Jl. Gondang Raya No. 14, Tembalang',
    dropoffNote: 'Taruh di rak sepatu bersih depan kamar A5',
  },
  {
    id: 'sub-006',
    customerId: 'cust-06',
    customerName: 'Salsabila Khairunnisa',
    customerPhone: '0858-6612-3098',
    period: 'bulanan',
    slotIds: ['pagi', 'malam'],
    variantId: 'reguler',
    preferences: ['Tidak Pedas'],
    address: 'Kos Griya Mulawarman, Jl. Mulawarman Selatan No. 5, Tembalang',
    dropoffNote: 'Titip lobi teras dalam dekat dispenser',
  },
  {
    id: 'sub-007',
    customerId: 'cust-07',
    customerName: 'Dimas Aditya',
    customerPhone: '0819-0445-7721',
    period: 'mingguan',
    slotIds: ['siang', 'malam'],
    variantId: 'reguler',
    preferences: ['Pisah Sambal'],
    address: 'Wisma Baskoro, Jl. Baskoro Raya No. 10, Tembalang',
    dropoffNote: 'Hubungi WA jika pagar depan dikunci',
  },
  {
    id: 'sub-008',
    customerId: 'cust-08',
    customerName: 'Intan Maharani',
    customerPhone: '0812-7731-6509',
    period: 'bulanan',
    slotIds: ['pagi', 'siang'],
    variantId: 'reguler',
    preferences: [],
    address: 'Kos Putri Banjarsari, Jl. Banjarsari Barat No. 11, Tembalang',
    dropoffNote: 'Titip meja kayu teras lantai 1',
  },
  {
    id: 'sub-009',
    customerId: 'cust-09',
    customerName: 'Kevin Ardiansyah',
    customerPhone: '0822-4190-5567',
    period: 'mingguan',
    slotIds: ['malam'],
    variantId: 'protein',
    preferences: ['Tanpa Sayur', 'Pisah Sambal'],
    address: 'Pondok Putra Ngesrep, Jl. Ngesrep Timur V No. 44, Tembalang',
    dropoffNote: 'Titip rak helm samping tangga kamar 12',
  },
  {
    id: 'sub-010',
    customerId: 'cust-10',
    customerName: 'Tiara Kusuma',
    customerPhone: '0856-4120-9930',
    period: 'bulanan',
    slotIds: ['siang'],
    variantId: 'hemat',
    preferences: ['Tidak Pedas'],
    address: 'Kos Putri Tirto Agung, Jl. Tirto Agung No. 19, Tembalang',
    dropoffNote: 'Letakkan di meja penerimaan paket kos',
  },
  {
    id: 'sub-011',
    customerId: 'cust-11',
    customerName: 'Hafiz Ramadhan',
    customerPhone: '0813-2944-8015',
    period: 'bulanan',
    slotIds: ['pagi', 'malam'],
    variantId: 'hemat',
    preferences: [],
    address: 'Kos Putra Jatimulyo, Jl. Jatimulyo No. 6, Tembalang',
    dropoffNote: 'Titip kursi panjang teras depan',
  },
  {
    id: 'sub-012',
    customerId: 'cust-12',
    customerName: 'Meisya Wulandari',
    customerPhone: '0878-3211-4092',
    period: 'mingguan',
    slotIds: ['pagi', 'siang'],
    variantId: 'protein',
    preferences: ['Tidak Pedas'],
    address: 'Kos Putri Sirojudin, Jl. Sirojudin No. 16, Tembalang',
    dropoffNote: 'Titip rak makanan dekat pintu kaca',
  },
  {
    id: 'sub-013',
    customerId: 'cust-13',
    customerName: 'Yoga Pratama',
    customerPhone: '0812-8834-1920',
    period: 'mingguan',
    slotIds: ['siang', 'malam'],
    variantId: 'reguler',
    preferences: ['Pisah Sambal'],
    address: 'Kos Putra Timoho, Jl. Timoho Timur II No. 9, Tembalang',
    dropoffNote: 'Gantung di pagar hijau nomor 9',
  },
  {
    id: 'sub-014',
    customerId: 'cust-14',
    customerName: 'Anisa Fitriani',
    customerPhone: '0857-2788-6104',
    period: 'bulanan',
    slotIds: ['siang'],
    variantId: 'reguler',
    preferences: [],
    address: 'Wisma Putri Bulusan, Jl. Bulusan Utara No. 15, Tembalang',
    dropoffNote: 'Titip di meja depan kamar lantai 1 nomor 3',
  },
];

// Generator tanggal aktif per slot saat checkout baru:
// Jika pada waktu simulasi (misal Senin, 7 Des 08:00 WIB) jam slot hari ini sudah lewat (misal Pagi 07:00),
// maka slot tersebut mulai dihitung dari besok (Selasa, 8 Des) dengan total hari aktif tetap utuh sesuai periode.
// Sementara slot yang jamnya belum lewat (Siang 12:00 / Malam 18:00) tetap dimulai Hari Ini.
export function getSlotOperationalDates(
  slotTime,
  count,
  operationalDays = [1, 2, 3, 4, 5, 6],
  simulatedNowIso = SIMULATED_NOW_ISO
) {
  const nowMs = new Date(simulatedNowIso).getTime();
  const todaySlotMs = new Date(`${SIMULATED_TODAY}T${slotTime}:00+07:00`).getTime();
  const startFrom = todaySlotMs <= nowMs ? SIMULATED_TOMORROW : SIMULATED_TODAY;
  return generateOperationalDates(startFrom, count, operationalDays);
}

// Helper pembuat jadwal makan per langganan baru
export function buildScheduleItemsForSubscription(
  subscription,
  catering,
  simulatedNowIso = SIMULATED_NOW_ISO
) {
  const variant =
    catering.variants.find((v) => v.id === subscription.variantId) || catering.variants[0];
  const slotMap = Object.fromEntries(catering.slots.map((s) => [s.id, s]));
  const items = [];

  subscription.slotIds.forEach((slotId) => {
    const slot = slotMap[slotId];
    if (!slot) return;
    const slotDates = getSlotOperationalDates(
      slot.time,
      subscription.activeDaysCount,
      catering.operationalDays,
      simulatedNowIso
    );
    const unitPrice = Math.max(0, slot.price + (variant?.priceDelta || 0));

    slotDates.forEach((dateStr) => {
      items.push({
        id: `sch-${subscription.id}-${dateStr}-${slotId}`,
        subscriptionId: subscription.id,
        customerId: subscription.customerId,
        cateringId: catering.id,
        date: dateStr,
        slotId: slot.id,
        slotLabel: slot.label,
        slotTime: slot.time,
        unitPrice,
        status: 'Terjadwal', // 'Terjadwal' | 'Terkirim' | 'Skip Menunggu' | 'Skip Disetujui' | 'Skip Ditolak'
        skipReason: '',
        skipRequestedAt: null,
        skipResolvedAt: null,
        deliveredAt: null,
      });
    });
  });

  items.sort((a, b) => a.date.localeCompare(b.date));
  return items;
}

export function createInitialDemoState() {
  const caterings = structuredClone(INITIAL_CATERINGS);
  const managedCatering = caterings.find((c) => c.id === MANAGED_CATERING_ID);
  const slotMap = Object.fromEntries(managedCatering.slots.map((s) => [s.id, s]));
  const variantMap = Object.fromEntries(managedCatering.variants.map((v) => [v.id, v]));

  const subscriptions = [];
  const scheduleItems = [];

  DUMMY_CUSTOMERS_SEED.forEach((seed, idx) => {
    const periodMeta = PERIOD_OPTIONS.find((p) => p.id === seed.period) || PERIOD_OPTIONS[0];
    const variant = variantMap[seed.variantId] || managedCatering.variants[0];
    const dates = generateOperationalDates(
      SIMULATED_TODAY,
      periodMeta.activeDays,
      managedCatering.operationalDays
    );

    const dailyCost = seed.slotIds.reduce((sum, slotId) => {
      const slot = slotMap[slotId];
      return sum + Math.max(0, (slot?.price || 0) + (variant?.priceDelta || 0));
    }, 0);
    const subtotal = dailyCost * periodMeta.activeDays;

    const sub = {
      id: seed.id,
      customerId: seed.customerId,
      customerName: seed.customerName,
      customerPhone: seed.customerPhone,
      isCurrentStudent: false,
      cateringId: managedCatering.id,
      cateringName: managedCatering.name,
      period: periodMeta.id,
      periodLabel: periodMeta.label,
      activeDaysCount: periodMeta.activeDays,
      maxSkipQuota: periodMeta.maxSkip,
      slotIds: [...seed.slotIds],
      variantId: variant.id,
      variantName: variant.name,
      preferences: [...seed.preferences],
      address: seed.address,
      dropoffNote: seed.dropoffNote,
      status: 'Aktif',
      paymentStatus: 'Lunas',
      subtotal,
      serviceFee: SERVICE_FEE,
      creditUsedCount: 0,
      creditDiscount: 0,
      totalPaid: subtotal + SERVICE_FEE,
      startDate: dates[0],
      endDate: dates[dates.length - 1],
      createdAt: `2026-12-06T${String(10 + (idx % 9)).padStart(2, '0')}:15:00+07:00`,
    };

    subscriptions.push(sub);

    // Untuk 14 pelanggan dummy, kita bangun jadwal 6 hari aktif pertama (mencakup Hari Ini, Besok, Lusa, dst.)
    // agar performa ringan di localStorage namun seluruh fitur Produksi, Skip, dan Daftar Antar akurat 100%.
    const simulatedDates = dates.slice(0, 6);
    simulatedDates.forEach((dateStr) => {
      seed.slotIds.forEach((slotId) => {
        const slot = slotMap[slotId];
        const unitPrice = Math.max(0, slot.price + (variant?.priceDelta || 0));
        const isInitialPendingSkip =
          seed.id === 'sub-003' && dateStr === SIMULATED_TOMORROW && slotId === 'siang';

        scheduleItems.push({
          id: `sch-${sub.id}-${dateStr}-${slotId}`,
          subscriptionId: sub.id,
          customerId: sub.customerId,
          cateringId: managedCatering.id,
          date: dateStr,
          slotId: slot.id,
          slotLabel: slot.label,
          slotTime: slot.time,
          unitPrice,
          status: isInitialPendingSkip ? 'Skip Menunggu' : 'Terjadwal',
          skipReason: isInitialPendingSkip
            ? 'Ada praktikum lapangan sampai sore di kampus'
            : '',
          skipRequestedAt: isInitialPendingSkip ? '2026-12-07T07:15:00+07:00' : null,
          skipResolvedAt: null,
          deliveredAt: null,
        });
      });
    });
  });

  // 1 Riwayat invoice periode lampau yang sudah selesai untuk mahasiswa utama (Vito)
  const invoices = [
    {
      id: 'INV-20261116-084',
      customerId: INITIAL_STUDENT_PROFILE.id,
      type: 'student_subscription',
      cateringId: 'catering-2',
      cateringName: 'Bento Kos Undip',
      title: 'Paket Mingguan · Bento Harian (Siang)',
      subtotal: 80000,
      serviceFee: SERVICE_FEE,
      creditDiscount: 0,
      totalPaid: 82000,
      paymentMethod: 'QRIS Escrow',
      status: 'Selesai',
      paidAt: '2026-11-16T19:40:00+07:00',
      periodRange: '16 Nov – 20 Nov 2026',
    },
  ];

  return {
    version: 2,
    simulatedNow: SIMULATED_NOW_ISO,
    activeRole: 'student', // 'student' | 'catering'
    studentTab: 'explore', // 'explore' | 'schedule' | 'subs' | 'profile'
    cateringTab: 'home', // 'home' | 'orders' | 'packages' | 'production'
    studentProfile: structuredClone(INITIAL_STUDENT_PROFILE),
    caterings,
    subscriptions,
    scheduleItems,
    portionCredits: [],
    invoices,
  };
}

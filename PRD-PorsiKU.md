# PRD: PorsiKu — Prototipe Mobile App B2B2C Marketplace Katering Mahasiswa (v2.0)

## 1. Ringkasan & Tujuan
PorsiKu adalah prototipe aplikasi mobile (dibangun sebagai Mobile-First Web App / PWA) dengan model bisnis **B2B2C Marketplace**. Aplikasi ini menghubungkan mahasiswa (khususnya area UNDIP Tembalang & Banyumanik, Semarang) dengan mitra katering lokal untuk langganan makan rutin, sekaligus menyediakan dashboard operasional bagi pemilik katering.

**Tujuan Prototipe:**
Mensimulasikan tampilan mobile app yang bersih serta logika bisnis end-to-end secara nyata di sisi frontend (`localStorage` + shared React Context), sehingga aksi di sisi **Mahasiswa** langsung memengaruhi data di sisi **Mitra Katering** secara real-time tanpa backend.

## 2. Tech Stack & Arsitektur
- **Framework:** React + Vite
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons:** `lucide-react`
- **State & Persistence:** React Context (`src/context/AppContext.jsx`) + sinkronisasi otomatis ke `localStorage` (lengkap dengan tombol `Reset Demo` untuk mengembalikan state awal).
- **Viewport Behavior:**
  - Di layar desktop: tampil di tengah dalam bingkai ponsel (`max-w-[390px]`, `min-h-[844px]`, border tipis, shadow halus).
  - Di layar ponsel: tampil *fullscreen* (`w-full min-h-dvh`).
  - Di bagian paling atas (di atas header aplikasi): **Demo Control Bar** tipis dan tidak mengganggu, berisi toggle cepat `[ Mode Mahasiswa | Mode Katering ]` dan tombol `Reset Demo`.

## 3. Arahan Desain UI/UX (Mobile-Native & Clean)
- **Bahasa:** 100% Bahasa Indonesia yang natural dan ringkas.
- **Estetika:** Bersih, fungsional, terasa seperti aplikasi mobile native. Hindari pola UI generik yang penuh kartu bertumpuk (*excessive rounded cards*), badge berlebihan, atau tombol berdesakan. Gunakan pembatas garis tipis (`border-b`), hierarki tipografi yang tegas, dan ruang kosong (*whitespace*) yang lega.
- **Palet Warna:**
  - Permukaan utama: Putih (`#FFFFFF`) & Abu sangat muda (`#F8FAFC`).
  - Aksen utama (CTA & highlight makanan): Oranye hangat (`#E89B43` / `#D97706`).
  - Identitas & kontrol operasional (Catering Console): Navy/Slate gelap (`#1F3A5F`).
  - Status wajib disertai label teks (bukan warna saja): Hijau (Aktif/Disetujui/Terkirim), Amber (Menunggu), Merah (Ditolak/Terkunci), Abu (Selesai/Libur).
- **Navigasi:** Bottom Navigation Bar (maksimal 4 tab utama per peran) dengan area sentuh minimal 44px. Tidak boleh ada horizontal scroll yang tidak disengaja atau tombol *dead-end*.

## 4. Data Dummy & Entitas Awal
Gunakan data fiktif (tidak memakai nama katering asli atau data pribadi nyata).

### 4.1 Daftar 4 Mitra Katering (Marketplace)
1. **Dapur Mbak Rina** *(Mitra Utama — terhubung penuh ke Catering Console)*
   - Wilayah: Tembalang | Hari Operasional: Senin–Sabtu (Minggu libur)
   - Slot: Pagi (07:00), Siang (12:00), Malam (18:00)
   - Harga dasar per porsi: Pagi Rp13.000, Siang Rp15.000, Malam Rp15.000
   - Varian Paket: Reguler (Rp0), Hemat Anak Kos (-Rp2.000/porsi), Tinggi Protein (+Rp3.000/porsi)
   - Status Akun SaaS Awal: **Paket Free** dengan **14 pelanggan aktif** (dari kuota maksimal 15).
2. **Bento Kos Undip**
   - Wilayah: Tembalang | Hari Operasional: Senin–Sabtu
   - Slot: Pagi, Siang, Malam | Kisaran: Rp14.000 – Rp18.000/porsi
3. **Warung Sehat Bulusan**
   - Wilayah: Tembalang | Hari Operasional: Senin–Jumat
   - Slot: Pagi, Siang | Kisaran: Rp15.000 – Rp17.000/porsi
4. **Dapur Bunda Banyumanik**
   - Wilayah: Banyumanik | Hari Operasional: Senin–Sabtu
   - Slot: Siang, Malam | Kisaran: Rp14.000 – Rp16.000/porsi

### 4.2 Data Awal Catering Console (Dapur Mbak Rina)
- Sediakan 14 pelanggan dummy aktif dengan kombinasi slot Pagi/Siang/Malam, alamat kos area Tembalang (misal: Kos Putra Melati, Wisma Baskoro, Kos Putri Sirojudin), dan catatan preferensi menu (misal: "Tidak Pedas", "Pisah Sambal").
- Sediakan 1 permintaan *skip* awal berstatus `Menunggu` dari salah satu pelanggan dummy agar tab *Permintaan Skip* langsung terlihat hidup sejak awal.

## 5. Aturan Bisnis & Logika Inti (Wajib Berjalan Nyata)

### BR-01: Aturan 1 Periode = 1 Katering
- Mahasiswa bebas menjelajahi semua katering di tab **Eksplor**.
- Jika mahasiswa sudah memiliki langganan berstatus `Aktif` pada periode berjalan, halaman detail katering lain tetap bisa dilihat, tetapi tombol **"Langganan Paket Ini"** dinonaktifkan dengan pesan jelas: *"Anda sudah memiliki langganan aktif di [Nama Katering] untuk periode ini."*

### BR-02: Kustomisasi Paket, Menu Ringkas & Hari Operasional
Saat *checkout*, mahasiswa memilih:
1. **Periode:** Mingguan (5 hari aktif) atau Bulanan (20 hari aktif). Generator jadwal wajib melewati hari libur katering (misal: hari Minggu dilewati).
2. **Slot Makan:** Checkbox Pagi (07:00), Siang (12:00), dan/atau Malam (18:00) sesuai ketersediaan mitra.
3. **Varian Paket Ringkas:** Pilih 1 varian (Reguler / Hemat / Tinggi Protein) + preview contoh menu Senin–Jumat.
4. **Preferensi Cepat (Opsional):** Chip toggle (`Tidak Pedas`, `Tanpa Sayur`, `Pisah Sambal`).
5. **Alamat Pengantaran:** Input Alamat Kos & Catatan Titip (misal: *"Titip rak depan kamar 4"*).

### BR-03: Simulasi Pembayaran QRIS & Unit Economics
- Ringkasan checkout menampilkan: Subtotal Porsi + **Biaya Layanan Aplikasi Rp2.000** (menutup biaya MDR pada paket Free) = Total Bayar.
- Jika mahasiswa memiliki **Saldo Kredit Porsi** pada katering dan slot yang sama, tampilkan opsi pakai kredit untuk memotong harga.
- Modal pembayaran menampilkan **SVG QRIS Dummy** berlabel `QRIS SIMULASI — BUKAN QR ASLI`, keterangan escrow (*"Dana ditahan aman dan dicairkan berkala ke mitra setelah pesanan terkirim"*), dan tombol **"Simulasikan Bayar Berhasil"**.
- Setelah diklik: status tagihan berubah menjadi `Lunas`, langganan menjadi `Aktif`, jadwal makan mahasiswa langsung terbentuk, dan jumlah pelanggan aktif di `Dapur Mbak Rina` bertambah (misal dari `14/15` menjadi `15/15`).

### BR-04: Aturan Skip, Batas H-12 Jam & Kredit Porsi
- **Jatah Maksimal Skip:** Mingguan = maks **2 slot**; Bulanan = maks **5 slot**. Tampilkan sisa jatah skip di layar Jadwal mahasiswa.
- **Batas Cut-Off (Default H-12 Jam):**
  - Gunakan waktu simulasi konsisten (misal: Hari Ini pukul `08:00 WIB`).
  - Slot hari ini yang kurang dari batas cut-off (Sarapan 07:00 & Siang 12:00) otomatis terkunci dengan label `Lewat batas H-12 jam`.
  - Slot di atas batas cut-off (misal Malam 18:00 jika cut-off H-12 tidak terlewati, atau besok dan seterusnya) dapat diajukan *skip*.
  - Batas cut-off ini **dapat diubah** di menu Pengaturan Catering Console (`H-12 Jam` atau `H-24 Jam`) dan langsung memengaruhi kelayakan tombol skip di sisi mahasiswa.
- **Alur Persetujuan & Dampak Produksi:**
  - Mahasiswa klik **Ajukan Skip** → status jadwal menjadi `Skip Menunggu`. **Angka produksi katering TIDAK berkurang.**
  - Admin Katering membuka tab **Pesanan > Permintaan Skip**:
    - Klik **Setujui** → status jadwal mahasiswa menjadi `Skip Disetujui`, **angka Produksi langsung berkurang 1**, nama mahasiswa hilang dari *Daftar Antar* slot tersebut, dan mahasiswa mendapat **+1 Kredit Porsi** (terikat pada katering & slot yang sama).
    - Klik **Tolak** → status jadwal menjadi `Skip Ditolak`, angka Produksi tetap utuh, kuota skip mahasiswa dikembalikan.

### BR-05: Rumus Kalkulasi Produksi & Bukti Pengantaran
- Rumus tab **Produksi** per tanggal dan per slot:
  `Total Porsi Masak = Langganan Aktif - Skip Disetujui`
- Tampilkan rincian per varian menu & catatan preferensi (misal: *"2 porsi Tidak Pedas"*).
- Di sub-tab **Daftar Antar Hari Ini**, tampilkan daftar mahasiswa aktif (tidak termasuk yang *skip disetujui*) beserta alamat kos, catatan titip, dan tombol **`Tandai Terkirim`**.
- Ketika `Tandai Terkirim` ditekan oleh katering, status jadwal pada slot tersebut di sisi **Mahasiswa** langsung berubah menjadi `Terkirim`.

### BR-06: Model Bisnis Freemium (Sisi Katering)
- **Paket Free (Default Awal):**
  - Tampil di marketplace.
  - Maksimal **15 pelanggan aktif** (tampilkan progress bar `14/15` di Beranda; jika mencapai `15/15`, tampilkan banner batas kuota).
  - Tab **Produksi** (Kalkulasi Porsi Otomatis & Daftar Antar) dalam keadaan **terkunci** (tampilan preview blur + CTA *"Upgrade ke Pro — Rp99.000/bln"*).
- **Paket Pro (Rp99.000/bulan):**
  - Upgrade dilakukan lewat modal **QRIS Simulasi** yang sama.
  - Membuka kuota pelanggan tanpa batas dan membuka penuh tab **Produksi**.
  - Sediakan juga switch cepat Free/Pro di halaman Pengaturan untuk kemudahan presentasi.

## 6. Peta Layar & Navigasi

### A. Student Portal (Bottom Nav: 4 Tab)
1. **Eksplor:** Search bar, filter Wilayah (Semua/Tembalang/Banyumanik) & Slot (Pagi/Siang/Malam), daftar 4 katering → klik masuk ke **Detail Katering** → **Checkout & Atur Menu** → **Modal QRIS Simulasi**.
2. **Jadwal:** Header ringkas (sisa jatah skip & info cut-off aktif), daftar agenda makan dikelompokkan per tanggal & slot, status (`Terjadwal`, `Terkirim`, `Skip Menunggu`, `Skip Disetujui`, `Skip Ditolak`), tombol **Ajukan Skip** (dengan modal konfirmasi alasan opsional).
3. **Langganan:** Kartu langganan aktif saat ini (nama katering, periode, slot, varian menu, alamat kos), kotak **Saldo Kredit Porsi** (terikat katering & slot), dan riwayat pembayaran/invoice simulasi.
4. **Profil:** Profil mahasiswa dummy (misal: *Vito — Mahasiswa UNDIP*), alamat kos tersimpan, dan info bantuan/aturan layanan.

### B. Catering Console — Dapur Mbak Rina (Bottom Nav: 4 Tab)
1. **Beranda:** Badge status plan (`Free` / `Pro`), indikator kuota pelanggan (`14/15`), ringkasan angka hari ini (Pelanggan Aktif, Permintaan Skip Menunggu, Total Porsi Hari Ini), dan akses cepat ke **Pengaturan** (ubah cut-off H-12/H-24 jam & toggle Free/Pro).
2. **Pesanan:** Dua sub-tab:
   - **Permintaan Skip:** Daftar pengajuan skip dari mahasiswa dengan tombol **Setujui** & **Tolak** (beserta konfirmasi).
   - **Pelanggan Aktif:** Daftar pelanggan aktif, paket yang diambil, alamat kos, dan status pembayaran.
3. **Paket:** Daftar paket & slot yang ditawarkan Dapur Mbak Rina; fitur tambah/edit harga atau aktifkan/nonaktifkan slot (perubahan langsung terlihat di halaman Eksplor Mahasiswa).
4. **Produksi:** *(Terkunci di mode Free, terbuka di mode Pro)* Terbagi dua sub-tab:
   - **Rekap Porsi:** Filter tanggal (Hari Ini / Besok / Lusa) & slot (Pagi / Siang / Malam). Menampilkan breakdown rumus `Aktif - Skip Disetujui = Total Masak` dan ringkasan catatan khusus (misal jumlah Tidak Pedas).
   - **Daftar Antar:** Daftar pengantaran per slot berisi nama, alamat kos, catatan titip, preferensi menu, dan tombol **`Tandai Terkirim`**.

## 7. Skenario Uji Demo (Acceptance Criteria)
1. Di Mode Mahasiswa, pilih **Dapur Mbak Rina**, atur paket Mingguan + slot Pagi & Siang + preferensi `Tidak Pedas` + isi alamat kos → bayar via QRIS Simulasi.
2. Cek kembali katering lain di tab Eksplor → tombol langganan terkunci (BR-01).
3. Di tab Jadwal Mahasiswa, slot hari ini yang lewat H-12 jam terkunci; ajukan skip pada slot besok → status `Skip Menunggu`.
4. Pindah ke Mode Katering → kuota pelanggan terlihat penuh `15/15` (Paket Free). Buka tab Produksi → terkunci. Klik **Upgrade ke Pro** via QRIS Simulasi → tab Produksi terbuka.
5. Catat angka porsi besok di tab Produksi (masih utuh meski skip masih `Menunggu`). Pindah ke tab Pesanan > Permintaan Skip → klik **Setujui**.
6. Kembali ke tab Produksi → angka porsi besok berkurang 1. Cek Daftar Antar Hari Ini → klik **`Tandai Terkirim`** pada mahasiswa.
7. Pindah ke Mode Mahasiswa → jadwal hari ini berstatus `Terkirim`, jadwal besok berstatus `Skip Disetujui`, dan tab Langganan menampilkan `+1 Kredit Porsi` (Dapur Mbak Rina).
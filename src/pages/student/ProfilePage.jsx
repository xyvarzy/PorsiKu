import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, HelpCircle, Save, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function ProfilePage() {
  const { studentProfile, updateStudentProfile, activeStudentSubscription } = useApp();

  const [name, setName] = useState(studentProfile.name);
  const [phone, setPhone] = useState(studentProfile.phone);
  const [savedAddress, setSavedAddress] = useState(studentProfile.savedAddress);
  const [savedDropoffNote, setSavedDropoffNote] = useState(studentProfile.savedDropoffNote);
  const [errors, setErrors] = useState({});
  const [savedToast, setSavedToast] = useState(false);

  // Sinkronkan form jika Reset Demo ditekan
  useEffect(() => {
    setName(studentProfile.name);
    setPhone(studentProfile.phone);
    setSavedAddress(studentProfile.savedAddress);
    setSavedDropoffNote(studentProfile.savedDropoffNote);
    setErrors({});
  }, [studentProfile]);

  const initials = studentProfile.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = 'Nama lengkap wajib diisi.';
    if (!phone.trim()) nextErrors.phone = 'Nomor WhatsApp wajib diisi.';
    if (!savedAddress.trim()) nextErrors.savedAddress = 'Alamat kos wajib diisi.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setSavedToast(false);
      return;
    }

    updateStudentProfile({
      name: name.trim(),
      phone: phone.trim(),
      savedAddress: savedAddress.trim(),
      savedDropoffNote: savedDropoffNote.trim(),
    });
    setErrors({});
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 3500);
  };

  return (
    <div className="flex-1 flex flex-col bg-white">
      <header className="px-4 pt-4 pb-3.5 border-b border-slate-200">
        <h1 className="text-xl font-bold text-slate-900">Profil Mahasiswa</h1>
        <p className="text-xs text-slate-600 mt-0.5">
          Data pengantaran kos tersimpan dan panduan layanan PorsiKu
        </p>
      </header>

      <div className="flex-1 divide-y divide-slate-200">
        {/* Identitas Mahasiswa */}
        <section className="px-4 py-5 flex items-center gap-3.5">
          <div
            aria-hidden="true"
            className="w-12 h-12 rounded-full bg-brand-amber-strong text-white font-bold text-base flex items-center justify-center shrink-0 font-display"
          >
            {initials || 'MH'}
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900 truncate">{studentProfile.name}</h2>
            <p className="text-xs text-slate-700">{studentProfile.campus}</p>
            <p className="text-[11px] text-slate-500 tabular-nums mt-0.5">
              NIM {studentProfile.nim}
            </p>
          </div>
        </section>

        {/* Form Alamat Kos & Catatan Titip */}
        <section className="px-4 py-5 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Alamat Kos Tersimpan</h2>

          <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
            <div className="space-y-1.5">
              <label htmlFor="profile-name" className="block text-xs font-semibold text-slate-800">
                Nama Penerima
              </label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={Boolean(errors.name)}
                className={`w-full min-h-[42px] rounded-md border px-3 py-2 text-sm text-slate-900 bg-white ${
                  errors.name ? 'border-rose-600' : 'border-slate-300'
                }`}
              />
              {errors.name && (
                <p role="alert" className="text-xs font-medium text-rose-700 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  {errors.name}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-phone" className="block text-xs font-semibold text-slate-800">
                Nomor WhatsApp Aktif
              </label>
              <input
                id="profile-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                aria-invalid={Boolean(errors.phone)}
                className={`w-full min-h-[42px] rounded-md border px-3 py-2 text-sm text-slate-900 bg-white tabular-nums ${
                  errors.phone ? 'border-rose-600' : 'border-slate-300'
                }`}
              />
              {errors.phone && (
                <p role="alert" className="text-xs font-medium text-rose-700 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  {errors.phone}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="profile-address"
                className="block text-xs font-semibold text-slate-800"
              >
                Alamat Lengkap Kos
              </label>
              <textarea
                id="profile-address"
                rows={2}
                value={savedAddress}
                onChange={(e) => setSavedAddress(e.target.value)}
                aria-invalid={Boolean(errors.savedAddress)}
                placeholder="Nama kos, jalan, nomor kamar, kelurahan"
                className={`w-full rounded-md border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 bg-white ${
                  errors.savedAddress ? 'border-rose-600' : 'border-slate-300'
                }`}
              />
              {errors.savedAddress && (
                <p role="alert" className="text-xs font-medium text-rose-700 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  {errors.savedAddress}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-note" className="block text-xs font-semibold text-slate-800">
                Catatan Titip Pengantaran
              </label>
              <input
                id="profile-note"
                type="text"
                value={savedDropoffNote}
                onChange={(e) => setSavedDropoffNote(e.target.value)}
                placeholder="Contoh: Titip di rak makan dekat tangga lantai 1"
                className="w-full min-h-[42px] rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 bg-white"
              />
            </div>

            {savedToast && (
              <div
                role="status"
                className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Profil dan alamat kos tersimpan berhasil diperbarui
                  {activeStudentSubscription
                    ? ` serta disinkronkan ke langganan aktif (${activeStudentSubscription.cateringName}).`
                    : '.'}
                </span>
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[44px] px-4 py-2.5 rounded-md bg-brand-amber-strong hover:bg-amber-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              Simpan Perubahan Alamat
            </button>
          </form>
        </section>

        {/* Bantuan & Aturan Layanan */}
        <section className="px-4 py-5 space-y-3 bg-slate-50/60">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-slate-700" aria-hidden="true" />
            Aturan Layanan PorsiKu
          </h2>

          <dl className="space-y-3 text-xs leading-relaxed">
            <div className="space-y-0.5">
              <dt className="font-semibold text-slate-900">1 Periode = 1 Katering Aktif</dt>
              <dd className="text-slate-600">
                Demi kepastian rute kurir dan escrow, setiap mahasiswa hanya dapat memiliki satu
                paket katering aktif dalam periode yang sama.
              </dd>
            </div>

            <div className="space-y-0.5">
              <dt className="font-semibold text-slate-900">Aturan Skip &amp; Kredit Porsi</dt>
              <dd className="text-slate-600">
                Paket Mingguan memiliki jatah maks. 2x skip dan Bulanan maks. 5x skip sebelum batas
                cut-off mitra (H-12 atau H-24 jam). Skip yang disetujui otomatis menjadi +1 Kredit
                Porsi di katering &amp; slot yang sama.
              </dd>
            </div>

            <div className="space-y-0.5 flex items-start gap-2 pt-1">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <dt className="font-semibold text-slate-900">Dana Aman dengan Escrow QRIS</dt>
                <dd className="text-slate-600">
                  Pembayaran langganan ditahan di rekening bersama PorsiKu dan dicairkan berkala ke
                  mitra katering sesuai porsi yang telah dikirim.
                </dd>
              </div>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}

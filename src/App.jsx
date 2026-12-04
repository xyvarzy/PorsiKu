import React, { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { useApp } from './context/AppContext';
import { PRO_PLAN_PRICE } from './data/mockData';
import MobileFrame from './components/MobileFrame';
import BottomNav from './components/BottomNav';
import QrisModal from './components/QrisModal';
import CateringSettingsModal from './components/CateringSettingsModal';

// Student Portal Screens
import ExplorePage from './pages/student/ExplorePage';
import SchedulePage from './pages/student/SchedulePage';
import SubsPage from './pages/student/SubsPage';
import ProfilePage from './pages/student/ProfilePage';

// Catering Console Screens
import HomePage from './pages/catering/HomePage';
import OrdersPage from './pages/catering/OrdersPage';
import PackagesPage from './pages/catering/PackagesPage';
import ProductionPage from './pages/catering/ProductionPage';

export default function App() {
  const {
    activeRole,
    studentTab,
    cateringTab,
    setCateringTab,
    managedCatering,
    upgradeToProViaQris,
  } = useApp();

  const [ordersInitialSubTab, setOrdersInitialSubTab] = useState('skip');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isProQrisOpen, setIsProQrisOpen] = useState(false);
  const [proUpgradeBanner, setProUpgradeBanner] = useState(false);

  const handleOpenOrdersSubTab = (targetSubTab) => {
    setOrdersInitialSubTab(targetSubTab);
    setCateringTab('orders');
  };

  const handleConfirmProQris = () => {
    upgradeToProViaQris();
    setIsProQrisOpen(false);
    setProUpgradeBanner(true);
  };

  const renderStudentContent = () => {
    switch (studentTab) {
      case 'schedule':
        return <SchedulePage />;
      case 'subs':
        return <SubsPage />;
      case 'profile':
        return <ProfilePage />;
      case 'explore':
      default:
        return <ExplorePage />;
    }
  };

  const renderCateringContent = () => {
    switch (cateringTab) {
      case 'orders':
        return <OrdersPage initialSubTab={ordersInitialSubTab} />;
      case 'packages':
        return <PackagesPage />;
      case 'production':
        return (
          <ProductionPage
            onOpenProQris={() => setIsProQrisOpen(true)}
            onOpenSettings={() => setIsSettingsOpen(true)}
          />
        );
      case 'home':
      default:
        return (
          <HomePage
            onOpenSettings={() => setIsSettingsOpen(true)}
            onOpenProQris={() => setIsProQrisOpen(true)}
            onOpenOrdersSubTab={handleOpenOrdersSubTab}
          />
        );
    }
  };

  return (
    <MobileFrame bottomNav={<BottomNav />}>
      {activeRole === 'catering' && proUpgradeBanner && (
        <div
          role="status"
          className="px-4 py-3 bg-emerald-50 border-b border-emerald-200 flex items-start justify-between gap-2 text-xs text-emerald-950 shrink-0"
        >
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              <strong>Selamat! Akun {managedCatering.name} telah aktif di Paket Pro.</strong> Kuota
              pelanggan tanpa batas serta tab Produksi &amp; Daftar Antar kini terbuka penuh.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setProUpgradeBanner(false)}
            aria-label="Tutup pemberitahuan upgrade Pro"
            className="w-6 h-6 rounded inline-flex items-center justify-center shrink-0 cursor-pointer hover:bg-emerald-100"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {activeRole === 'student' ? renderStudentContent() : renderCateringContent()}

      {/* Modal Pengaturan Katering (Cut-off H-12 / H-24 & Switch Cepat Free / Pro) */}
      <CateringSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onRequestProQris={() => setIsProQrisOpen(true)}
      />

      {/* Modal QRIS Simulasi untuk Upgrade Paket Pro Mitra */}
      <QrisModal
        isOpen={isProQrisOpen}
        onClose={() => setIsProQrisOpen(false)}
        onConfirmPayment={handleConfirmProQris}
        merchantName="PT PorsiKu Teknologi (SaaS Mitra)"
        subtitle={`Upgrade Paket Pro Bulanan · ${managedCatering.name}`}
        amount={PRO_PLAN_PRICE}
        escrowNote="Pembayaran mengaktifkan kuota pelanggan tanpa batas, Rekap Porsi Masak otomatis, dan Daftar Antar kurir selama 30 hari."
        confirmLabel="Simulasikan Bayar Berhasil"
        accentVariant="catering"
      />
    </MobileFrame>
  );
}

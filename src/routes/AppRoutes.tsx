import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';

const KonfirmasiPesananPage = lazy(() => import('../pages/user/KonfirmasiPesananPage'));
const LacakPesananPage = lazy(() => import('../pages/user/LacakPesananPage'));
const LandingPage = lazy(() => import('../pages/user/LandingPage'));
const NotaPage = lazy(() => import('../pages/user/NotaPage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));
const PembayaranPage = lazy(() => import('../pages/user/PembayaranPage'));
const PilihLayananPage = lazy(() => import('../pages/user/PilihLayananPage'));

function RouteFallback() {
  return (
    <div className="route-loading" role="status" aria-live="polite">
      <span className="route-loading__spinner" aria-hidden="true" />
      <span>Memuat halaman…</span>
    </div>
  );
}

/**
 * Daftar route frontend versi WhatsApp (tanpa login, tanpa database).
 * Semua pesanan dikirim langsung ke WhatsApp admin.
 */
export default function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/layanan" element={<PilihLayananPage />} />
        <Route path="/pembayaran" element={<PembayaranPage />} />
        <Route path="/konfirmasi-pesanan" element={<KonfirmasiPesananPage />} />
        <Route path="/lacak-pesanan" element={<LacakPesananPage />} />
        <Route path="/nota/:orderId" element={<NotaPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

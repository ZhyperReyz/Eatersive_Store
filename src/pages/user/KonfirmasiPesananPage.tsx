import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import UserHeader from '../../components/user/UserHeader';
import { formatCurrency, formatOrderDateTime } from '../../lib/checkout';
import { findOrder, latestOrder } from '../../lib/order-store';
import {
  buildOrderMessage,
  buildWhatsAppUrl,
  GENERAL_CHAT_MESSAGE,
  openWhatsApp,
} from '../../lib/whatsapp';
import type { LocalOrder } from '../../types/eatersive';
import '../../styles/konfirmasi-pesanan.css';

export default function KonfirmasiPesananPage() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('order');
  const [order] = useState<LocalOrder | null>(() =>
    orderId ? findOrder(orderId) : latestOrder(),
  );
  const [message, setMessage] = useState('');

  useEffect(() => {
    document.title = 'Konfirmasi Pesanan — EaterSive';
  }, []);

  async function handleShare() {
    if (!order) return;

    const shareData = {
      title: 'Konfirmasi Pesanan EaterSive',
      text: `Rincian pesanan ${order.orderId}.`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }

      await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
      setMessage('Tautan konfirmasi berhasil disalin.');
    } catch (shareError) {
      if (shareError instanceof DOMException && shareError.name === 'AbortError') return;
      setMessage('Konfirmasi tidak dapat dibagikan. Silakan coba lagi.');
      console.error('Tidak dapat membagikan konfirmasi:', shareError);
    }
  }

  if (!order) {
    return (
      <div id="page-konfirmasi">
        <UserHeader />
        <main className="confirmation-layout">
          <section className="confirmation-main">
            <h1 id="confirmation-title">Rincian Pesanan Tidak Ditemukan</h1>
            <p className="intro">
              Pesanan ini tidak tersimpan di perangkat Anda. Riwayat pesanan hanya tersimpan di
              browser yang dipakai saat memesan.
            </p>
            <div className="primary-actions">
              <Link className="button" to="/layanan">
                Pesan Layanan Lagi
              </Link>
            </div>
          </section>
        </main>
      </div>
    );
  }

  const whatsappUrl = buildWhatsAppUrl(buildOrderMessage(order));
  const estimate = order.items[0]?.estimate ?? '2–3 Hari';

  return (
    <div id="page-konfirmasi">
      <UserHeader />

      <main className="confirmation-layout">
        <section className="confirmation-main">
          <div className="success-icon" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <circle cx="16" cy="16" r="13" stroke="currentColor" strokeWidth="2.3" />
              <path
                d="m10 16.2 4 4 8-8.5"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h1 id="confirmation-title">Pesanan Berhasil Dibuat!</h1>
          <p className="intro">
            Rincian pesanan <strong>{order.orderId}</strong> sudah disiapkan untuk dikirim ke
            WhatsApp admin EaterSive. Jika jendela WhatsApp belum terbuka, klik tombol{' '}
            <strong>Kirim ke WhatsApp</strong> di bawah ini. Simpan nomor pesanan untuk mengecek
            status kapan saja.
          </p>

          <section className="next-steps" aria-labelledby="steps-title">
            <div className="steps-copy">
              <span className="estimate">
                Estimasi Pengerjaan: <strong>{estimate}</strong>
              </span>
              <h2 id="steps-title">Langkah Selanjutnya:</h2>
              <ol>
                <li>
                  <span>1</span>
                  <p>
                    Tekan <strong>Kirim ke WhatsApp</strong> dan pastikan pesan pesanan Anda
                    terkirim ke admin EaterSive.
                  </p>
                </li>
                <li>
                  <span>2</span>
                  <p>
                    Tunggu balasan admin untuk konfirmasi ketersediaan layanan, jadwal
                    penjemputan, dan pembayaran.
                  </p>
                </li>
                <li>
                  <span>3</span>
                  <p>Siapkan sepatu Anda dalam wadah/kantong yang rapi untuk dijemput kurir.</p>
                </li>
              </ol>
            </div>
            <div className="abstract-art" role="img" aria-label="Ilustrasi abstrak berwarna pastel">
              <span className="art-ring" />
              <span className="art-orb art-orb--blue" />
              <span className="art-orb art-orb--peach" />
              <span className="art-orb art-orb--pink" />
              <span className="art-orb art-orb--violet" />
            </div>
          </section>

          <div className="primary-actions">
            <a
              className="button track-button"
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
            >
              Kirim ke WhatsApp <span aria-hidden="true">→</span>
            </a>
            <Link className="button button--outline" to={`/lacak-pesanan?order=${order.orderId}`}>
              Lacak Status Pesanan
            </Link>
            <Link className="button button--outline" to={`/nota/${order.orderId}`}>
              Cetak Nota
            </Link>
          </div>
          <p className="tracking-message" role="status" aria-live="polite">
            {message}
          </p>

          <section className="support-card">
            <span className="support-icon" aria-hidden="true">
              ◷
            </span>
            <div>
              <h2>Butuh Bantuan Mendadak?</h2>
              <p>Hubungi CS kami via WhatsApp (08:00 - 20:00 WIB)</p>
            </div>
            <a href={buildWhatsAppUrl(GENERAL_CHAT_MESSAGE)} target="_blank" rel="noreferrer">
              Chat Sekarang
            </a>
          </section>
        </section>

        <aside className="order-card" aria-labelledby="order-title">
          <div className="order-card-heading">
            <h2 id="order-title">
              <span aria-hidden="true">▣</span> Rincian Pesanan
            </h2>
            <span className="status-pill status--pending">{order.status}</span>
          </div>
          <div className="order-card-body">
            <div className="order-meta">
              <div>
                <span>ID Pesanan</span>
                <strong>{order.orderId}</strong>
              </div>
              <div className="order-date">
                <span>Tanggal</span>
                <strong>{formatOrderDateTime(order.createdAt)} WIB</strong>
              </div>
            </div>
            <div className="order-details">
              <div className="detail-row">
                <span className="detail-icon" aria-hidden="true">
                  ⌖
                </span>
                <div>
                  <span>Alamat Penjemputan</span>
                  <strong>
                    {[order.address.address, order.address.recipient].filter(Boolean).join(' · ') ||
                      '—'}
                  </strong>
                </div>
              </div>
              <div className="detail-row">
                <span className="detail-icon" aria-hidden="true">
                  ▱
                </span>
                <div>
                  <span>Kontak</span>
                  <strong>{order.address.phone || '—'}</strong>
                </div>
              </div>
              {order.address.notes && (
                <div className="detail-row">
                  <span className="detail-icon" aria-hidden="true">
                    ✎
                  </span>
                  <div>
                    <span>Catatan</span>
                    <strong>{order.address.notes}</strong>
                  </div>
                </div>
              )}
            </div>
            <div className="items-section">
              <h3>Item &amp; Layanan</h3>
              <ul className="confirmed-items">
                {order.items.map((item) => (
                  <li key={item.serviceId}>
                    <span>
                      {item.name}
                      {item.quantity > 1 ? ` × ${item.quantity}` : ''}
                    </span>
                    <strong>{formatCurrency(item.subtotal)}</strong>
                  </li>
                ))}
              </ul>
            </div>

            <div className="summary-breakdown">
              <div>
                <span>Subtotal</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </div>

            <div className="confirmed-total">
              <strong>Total Bayar</strong>
              <strong>{formatCurrency(order.total)}</strong>
            </div>
          </div>
          <div className="order-card-actions">
            <button type="button" onClick={() => openWhatsApp(buildOrderMessage(order))}>
              <span aria-hidden="true">➤</span> Kirim ke WhatsApp
            </button>
            <span className="action-divider" />
            <button type="button" onClick={handleShare}>
              <span aria-hidden="true">⌯</span> Bagikan
            </button>
          </div>
        </aside>
      </main>
    </div>
  );
}

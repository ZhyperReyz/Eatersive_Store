import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import UserHeader from '../../components/user/UserHeader';
import { formatCurrency, formatOrderDateTime } from '../../lib/checkout';
import { findOrder, latestOrder } from '../../lib/order-store';
import {
  buildOrderStatusMessage,
  buildReviewMessage,
  buildWhatsAppUrl,
  openWhatsApp,
} from '../../lib/whatsapp';
import type { LocalOrder } from '../../types/eatersive';
import '../../styles/lacak-pesanan.css';

export default function LacakPesananPage() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('order');
  const [order] = useState<LocalOrder | null>(() =>
    orderId ? findOrder(orderId) : latestOrder(),
  );
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [message, setMessage] = useState('');
  const [messageIsError, setMessageIsError] = useState(false);

  useEffect(() => {
    document.title = 'Lacak Pesanan — EaterSive';
  }, []);

  function handleReviewSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessageIsError(false);

    if (rating === 0) {
      setMessageIsError(true);
      setMessage('Pilih rating bintang terlebih dahulu.');
      return;
    }

    if (!reviewText.trim()) {
      setMessageIsError(true);
      setMessage('Tuliskan ulasan Anda terlebih dahulu.');
      return;
    }

    openWhatsApp(buildReviewMessage(order, rating, reviewText));
    setMessage(
      'Ulasan sudah disiapkan di WhatsApp. Tekan tombol kirim di aplikasi WhatsApp untuk mengirimkannya.',
    );
  }

  return (
    <div id="page-lacak">
      <UserHeader />

      <main className="tracking-layout">
        <div className="tracking-column">
          <section className="page-heading">
            <p className="eyebrow">
              <span aria-hidden="true">◉</span> Status Pesanan
            </p>
            <h1>Lacak Pesanan Anda</h1>
            {order && (
              <p>
                Order ID: <strong>{order.orderId}</strong>{' '}
                <span>{formatOrderDateTime(order.createdAt)}</span>
              </p>
            )}
            <p>
              Pesanan dikirim langsung ke WhatsApp admin. Status terbaru dikonfirmasi oleh admin
              melalui chat WhatsApp.
            </p>
          </section>

          {!order && (
            <section className="timeline-card">
              <p className="empty-order">
                Belum ada pesanan di perangkat ini. Silakan <Link to="/layanan">pilih layanan</Link>{' '}
                dan selesaikan checkout. Riwayat pesanan hanya tersimpan di browser yang dipakai
                saat memesan.
              </p>
            </section>
          )}

          {order && (
            <>
              <section className="timeline-card" aria-labelledby="timeline-title">
                <h2 id="timeline-title">
                  <span aria-hidden="true">◷</span> Timeline Pengerjaan
                </h2>
                <div className="order-status-banner">
                  <span className="order-status-marker" aria-hidden="true">
                    ▣
                  </span>
                  <div>
                    <strong>{order.status}</strong>
                    <p>
                      Pesanan sudah dibuat dan menunggu konfirmasi admin melalui WhatsApp.
                    </p>
                  </div>
                </div>

                <ol className="timeline">
                  <li className="timeline-step is-complete is-current" aria-current="step">
                    <span className="timeline-marker" aria-hidden="true">
                      ▣
                    </span>
                    <div className="timeline-copy">
                      <h3>
                        Pesanan Dibuat <span className="current-status">Saat ini</span>
                      </h3>
                      <p>Rincian pesanan dikirim ke admin EaterSive melalui WhatsApp.</p>
                      <time>{formatOrderDateTime(order.createdAt)}</time>
                    </div>
                  </li>
                </ol>

                <p className="timeline-hint">
                  Langkah berikutnya (penjemputan, pengerjaan, pengantaran) dikonfirmasi admin
                  melalui WhatsApp.
                </p>

                <div className="primary-actions">
                  <a
                    className="button track-button"
                    href={buildWhatsAppUrl(buildOrderStatusMessage(order))}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Tanya Status via WhatsApp <span aria-hidden="true">→</span>
                  </a>
                </div>
              </section>

              <section className="service-details" aria-labelledby="details-title">
                <h2 id="details-title">
                  <span aria-hidden="true">▧</span> Detail Item &amp; Layanan
                </h2>
                {order.items.map((item) => (
                  <article className="service-detail-card" key={item.serviceId}>
                    <div className="service-detail-main">
                      <div className="service-name-row">
                        <h3>
                          {item.name}
                          {item.quantity > 1 ? ` × ${item.quantity}` : ''}
                        </h3>
                        <span className="service-label">{item.category}</span>
                      </div>
                      <p className="service-description">
                        Estimasi pengerjaan: {item.estimate}.
                      </p>
                      <div className="service-specs">
                        <span>
                          Jumlah<strong>{item.quantity}</strong>
                        </span>
                        <span>
                          Harga satuan<strong>{formatCurrency(item.price)}</strong>
                        </span>
                        <span>
                          Subtotal<strong>{formatCurrency(item.subtotal)}</strong>
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
                <div className="detail-info-grid">
                  <article className="detail-info">
                    <h3>
                      <span aria-hidden="true">⌖</span> Alamat Penjemputan
                    </h3>
                    <p>
                      {[order.address.address, order.address.recipient]
                        .filter(Boolean)
                        .join(' · ') || 'Alamat belum diisi'}
                    </p>
                  </article>
                  <article className="detail-info">
                    <h3>
                      <span aria-hidden="true">◷</span> Estimasi Selesai
                    </h3>
                    <p>
                      {order.items[0]?.estimate
                        ? `Perkiraan pengerjaan ${order.items[0].estimate}.`
                        : 'Estimasi dikonfirmasi admin via WhatsApp.'}
                    </p>
                  </article>
                  <article className="detail-info">
                    <h3>
                      <span aria-hidden="true">▱</span> Pembayaran
                    </h3>
                    <p>
                      Total {formatCurrency(order.total)} · dikonfirmasi via WhatsApp
                    </p>
                  </article>
                  <article className="detail-info">
                    <h3>
                      <span aria-hidden="true">♧</span> Nota
                    </h3>
                    <p>
                      <Link to={`/nota/${order.orderId}`}>Lihat &amp; cetak nota lengkap</Link>
                    </p>
                  </article>
                </div>
              </section>

              <aside className="info-alert">
                <span aria-hidden="true">ⓘ</span>
                <div>
                  <strong>Informasi Penting</strong>
                  <p>
                    Kami menjamin keamanan sepatu Anda 100%. Jika ada kendala dalam pengerjaan, tim
                    kami akan segera menghubungi Anda.
                  </p>
                </div>
              </aside>
            </>
          )}
        </div>

        <aside className="review-card" aria-labelledby="review-title">
          <div className="review-header">
            <span className="review-icon" aria-hidden="true">
              ▢
            </span>
            <div>
              <h2 id="review-title">Berikan Penilaian</h2>
              <p>Bantu kami meningkatkan kualitas layanan EaterSive.</p>
            </div>
          </div>
          <form id="review-form" onSubmit={handleReviewSubmit}>
            <fieldset className="rating-field">
              <legend>Bagaimana pengalaman Anda?</legend>
              <div
                className="star-rating"
                role="radiogroup"
                aria-label="Rating layanan"
                onMouseLeave={() => setHoveredRating(0)}
              >
                {[1, 2, 3, 4, 5].map((value) => {
                  const filled = value <= (hoveredRating || rating);
                  return (
                    <button
                      key={value}
                      type="button"
                      className={`${value <= rating ? 'is-selected ' : ''}${
                        value <= hoveredRating ? 'is-hovered' : ''
                      }`.trim()}
                      aria-label={`${value} bintang`}
                      aria-pressed={value === rating}
                      onMouseEnter={() => setHoveredRating(value)}
                      onClick={() => {
                        setRating(value);
                        setMessage('');
                        setMessageIsError(false);
                      }}
                    >
                      {filled ? '★' : '☆'}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <label className="review-label" htmlFor="review-text">
              Tuliskan ulasan Anda
            </label>
            <textarea
              id="review-text"
              name="review"
              placeholder="Ceritakan pengalaman Anda menggunakan EaterSive..."
              value={reviewText}
              onChange={(event) => setReviewText(event.target.value)}
              required
            />
            <p className={`review-message${messageIsError ? ' is-error' : ''}`} role="status">
              {message}
            </p>
            <button className="submit-review" type="submit">
              Kirim Ulasan via WhatsApp
            </button>
          </form>
        </aside>
      </main>
    </div>
  );
}

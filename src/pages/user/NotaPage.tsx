import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { formatCurrency, formatOrderDateTime } from '../../lib/checkout';
import { findOrder } from '../../lib/order-store';
import '../../styles/nota.css';

export default function NotaPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const order = orderId ? findOrder(orderId) : null;

  useEffect(() => {
    document.title = 'Nota Pesanan — EaterSive';
  }, []);

  if (!orderId || !order) {
    return (
      <main className="nota-loading" role="alert">
        <h1>Nota tidak ditemukan</h1>
        <p>
          Pesanan ini tidak tersimpan di perangkat Anda. Riwayat pesanan hanya tersimpan di
          browser yang dipakai saat memesan.
        </p>
        <Link className="button" to="/">
          Kembali ke Beranda
        </Link>
      </main>
    );
  }

  return (
    <div id="page-nota">
      <div className="nota-toolbar no-print">
        <Link to={`/lacak-pesanan?order=${order.orderId}`}>← Kembali ke pelacakan</Link>
        <div>
          <Link
            className="button button--outline"
            to={`/konfirmasi-pesanan?order=${order.orderId}`}
          >
            Konfirmasi
          </Link>
          <button className="button" type="button" onClick={() => window.print()}>
            Cetak Nota
          </button>
        </div>
      </div>

      <main className="nota-sheet">
        <header className="nota-header">
          <div>
            <p className="nota-brand">EaterSive</p>
            <p>Shoe care, made simple</p>
            <p>Jl. Gajah Mada Baru No. 135, Wonokromo, Surabaya</p>
            <p>WhatsApp: 0857-3011-3687 · halo@eatersive.id</p>
          </div>
          <div className="nota-title">
            <h1>NOTA PESANAN</h1>
            <p>
              <strong>{order.orderId}</strong>
            </p>
            <p>{formatOrderDateTime(order.createdAt)} WIB</p>
            <p className="nota-status status--pending">{order.status}</p>
          </div>
        </header>

        <section className="nota-meta">
          <div>
            <h2>Pelanggan</h2>
            <p>
              <strong>{order.address.recipient || '—'}</strong>
            </p>
            <p>{order.address.phone || '—'}</p>
            <p>{order.address.address || '—'}</p>
          </div>
          <div>
            <h2>Pembayaran</h2>
            <p>Metode: Konfirmasi via WhatsApp</p>
            <p>Status: Menunggu konfirmasi admin</p>
            <p>
              Estimasi pengerjaan: {order.items[0]?.estimate ?? 'Dikonfirmasi via WhatsApp'}
            </p>
          </div>
        </section>

        <table className="nota-table">
          <thead>
            <tr>
              <th scope="col">No</th>
              <th scope="col">Layanan</th>
              <th scope="col">Jumlah</th>
              <th scope="col">Harga</th>
              <th scope="col">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, index) => (
              <tr key={item.serviceId}>
                <td>{index + 1}</td>
                <td>{item.name}</td>
                <td>{item.quantity}</td>
                <td>{formatCurrency(item.price)}</td>
                <td>{formatCurrency(item.subtotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <section className="nota-totals">
          <div>
            <span>Subtotal</span>
            <span>{formatCurrency(order.total)}</span>
          </div>
          <div className="nota-grand-total">
            <strong>Total</strong>
            <strong>{formatCurrency(order.total)}</strong>
          </div>
        </section>

        {order.address.notes && (
          <section className="nota-note">
            <h2>Catatan</h2>
            <p>{order.address.notes}</p>
          </section>
        )}

        <footer className="nota-footer">
          <p>
            Nota ini dibuat otomatis oleh sistem EaterSive dan sah tanpa tanda tangan.
          </p>
          <p>Terima kasih telah mempercayakan sepatu Anda kepada kami.</p>
        </footer>
      </main>
    </div>
  );
}

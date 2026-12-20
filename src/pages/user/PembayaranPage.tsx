import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import UserHeader from '../../components/user/UserHeader';
import { SERVICES } from '../../data/services';
import { createOrderId, saveOrder } from '../../lib/order-store';
import {
  formatCurrency,
  normalizePhoneNumber,
  parseCartItems,
  readCheckoutAddress,
  saveCheckoutAddress,
  validateCheckoutAddress,
  validatePhoneNumber,
} from '../../lib/checkout';
import { buildOrderMessage, openWhatsApp } from '../../lib/whatsapp';
import type { CheckoutAddress, LocalOrder } from '../../types/eatersive';
import '../../styles/pembayaran.css';

const EMPTY_ADDRESS: CheckoutAddress = {
  address: '',
  recipient: '',
  phone: '',
  notes: '',
};

export default function PembayaranPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const formRef = useRef<HTMLFormElement>(null);
  const [savedAddressState] = useState(() => {
    const saved = readCheckoutAddress();
    const nextAddress = { ...EMPTY_ADDRESS, ...saved };
    nextAddress.phone = normalizePhoneNumber(nextAddress.phone);
    return { saved, address: nextAddress };
  });
  const [address, setAddress] = useState<CheckoutAddress>(savedAddressState.address);
  const [addressSaved, setAddressSaved] = useState(
    Boolean(savedAddressState.saved) &&
      !validateCheckoutAddress(savedAddressState.address.address) &&
      !validatePhoneNumber(savedAddressState.address.phone),
  );
  const [addressMessage, setAddressMessage] = useState(
    savedAddressState.saved ? 'Alamat tersimpan di perangkat ini.' : '',
  );
  const [addressMessageError, setAddressMessageError] = useState(false);
  const [bookingMessage, setBookingMessage] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const items = useMemo(
    () => parseCartItems(new URLSearchParams(location.search).get('items')),
    [location.search],
  );

  const serviceById = useMemo(
    () => Object.fromEntries(SERVICES.map((service) => [service.id, service])),
    [],
  );

  const orderItems = useMemo(
    () =>
      Object.entries(items).flatMap(([id, quantity]) => {
        const service = serviceById[id];
        return service ? [{ service, quantity }] : [];
      }),
    [items, serviceById],
  );

  const subtotal = orderItems.reduce(
    (sum, item) => sum + Math.round(item.service.price * item.quantity),
    0,
  );

  useEffect(() => {
    document.title = 'Pembayaran — EaterSive';
  }, []);

  useEffect(() => {
    if (!confirmOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setConfirmOpen(false);
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [confirmOpen]);

  function updateAddress(field: keyof CheckoutAddress, value: string) {
    setAddress((current) => ({ ...current, [field]: value }));
    setAddressSaved(false);
    setAddressMessage('');
    setAddressMessageError(false);
    setBookingMessage('');
  }

  /** Mengembalikan field pertama yang formatnya belum benar. */
  function checkAddressForm(data: CheckoutAddress): {
    field: 'address' | 'phone';
    message: string;
  } | null {
    const addressError = validateCheckoutAddress(data.address);
    if (addressError) return { field: 'address', message: addressError };

    const phoneError = validatePhoneNumber(data.phone);
    if (phoneError) return { field: 'phone', message: phoneError };

    return null;
  }

  function handleSaveAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!formRef.current?.reportValidity()) return;

    const nextAddress = { ...address, phone: normalizePhoneNumber(address.phone) };
    setAddress(nextAddress);

    const invalid = checkAddressForm(nextAddress);
    if (invalid) {
      setAddressSaved(false);
      setAddressMessageError(true);
      setAddressMessage(invalid.message);
      formRef.current?.querySelector<HTMLInputElement>(`[name="${invalid.field}"]`)?.focus();
      return;
    }

    try {
      saveCheckoutAddress(nextAddress);
      setAddressSaved(true);
      setAddressMessageError(false);
      setAddressMessage('Alamat berhasil disimpan di perangkat ini.');
    } catch (error) {
      console.error('Tidak dapat menyimpan alamat:', error);
      setAddressSaved(false);
      setAddressMessageError(true);
      setAddressMessage(
        'Alamat tidak dapat disimpan di perangkat ini. Periksa pengaturan penyimpanan browser.',
      );
    }
    setBookingMessage('');
  }

  function handleBooking() {
    if (!formRef.current?.reportValidity()) {
      formRef.current?.querySelector<HTMLElement>(':invalid')?.focus();
      setBookingMessage('Lengkapi dan simpan alamat sebelum melanjutkan.');
      return;
    }

    const nextAddress = { ...address, phone: normalizePhoneNumber(address.phone) };
    if (nextAddress.phone !== address.phone) setAddress(nextAddress);

    const invalidAddress = checkAddressForm(nextAddress);
    if (invalidAddress) {
      setAddressSaved(false);
      setAddressMessageError(true);
      setAddressMessage(invalidAddress.message);
      setBookingMessage(invalidAddress.message);
      formRef.current?.querySelector<HTMLInputElement>(`[name="${invalidAddress.field}"]`)?.focus();
      return;
    }

    if (!addressSaved) {
      setBookingMessage('Simpan alamat terlebih dahulu sebelum membuat booking.');
      return;
    }

    if (orderItems.length === 0) {
      setBookingMessage('Layanan belum dipilih. Kembali ke halaman layanan lalu coba lagi.');
      return;
    }

    setBookingMessage('');
    setConfirmOpen(true);
  }

  function confirmBooking() {
    setConfirmOpen(false);

    const nextAddress = { ...address, phone: normalizePhoneNumber(address.phone) };
    const order: LocalOrder = {
      orderId: createOrderId(),
      createdAt: new Date().toISOString(),
      address: nextAddress,
      items: orderItems.map(({ service, quantity }) => ({
        serviceId: service.id,
        name: service.name,
        category: service.category,
        price: service.price,
        quantity,
        subtotal: service.price * quantity,
        estimate: service.estimate,
        image: service.image,
      })),
      total: subtotal,
      status: 'Menunggu Konfirmasi',
    };

    try {
      saveOrder(order);
    } catch (error) {
      console.error('Tidak dapat menyimpan pesanan di perangkat:', error);
    }

    openWhatsApp(buildOrderMessage(order));
    navigate(`/konfirmasi-pesanan?order=${encodeURIComponent(order.orderId)}`);
  }

  return (
    <div id="page-pembayaran">
      <UserHeader />

      <main className="page-wrap">
        <div className="breadcrumbs">
          <Link to="/layanan">
            <span aria-hidden="true">←</span> Kembali ke Layanan
          </Link>
          <span aria-hidden="true">›</span>
          <span aria-current="page">Pembayaran</span>
        </div>
        <h1 className="page-title">Selesaikan Pesanan Anda</h1>

        <div className="checkout-layout">
          <div className="checkout-column">
            <section className="address-card" aria-labelledby="address-title">
              <div className="card-title">
                <span className="title-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path
                      d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />
                    <circle cx="12" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.8" />
                  </svg>
                </span>
                <h2 id="address-title">Tambah Alamat</h2>
              </div>
              <form id="address-form" ref={formRef} onSubmit={handleSaveAddress}>
                <label className="form-field">
                  <span>Alamat Lengkap</span>
                  <input
                    name="address"
                    autoComplete="street-address"
                    placeholder="Contoh: Jl. Melati No. 5, RT 02/RW 03, Kel. Sukamaju, Kec. Cibeunying, Bandung 40123"
                    value={address.address}
                    onChange={(event) => updateAddress('address', event.target.value)}
                    onBlur={() => {
                      const trimmed = address.address.trim();
                      if (trimmed !== address.address) updateAddress('address', trimmed);
                    }}
                    required
                  />
                  <small className="field-hint">
                    Tulis alamat lengkap: nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan, dan
                    kota. Jangan hanya menulis nama jalan atau kota saja.
                  </small>
                </label>
                <label className="form-field">
                  <span>Nama Penerima</span>
                  <input
                    name="recipient"
                    autoComplete="name"
                    placeholder="Contoh: Jeong Jaehyun"
                    value={address.recipient}
                    onChange={(event) => updateAddress('recipient', event.target.value)}
                    required
                  />
                </label>
                <label className="form-field">
                  <span>Nomor Telp</span>
                  <input
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="Contoh: +6281234567890"
                    value={address.phone}
                    onChange={(event) => updateAddress('phone', event.target.value)}
                    onBlur={() => {
                      const normalized = normalizePhoneNumber(address.phone);
                      if (normalized !== address.phone) updateAddress('phone', normalized);
                    }}
                    required
                  />
                  <small className="field-hint">
                    Wajib diawali +62. Nomor yang diawali 0 akan otomatis diubah, mis. 0812…
                    menjadi +62812…
                  </small>
                </label>
                <label className="form-field">
                  <span>Catatan</span>
                  <input
                    name="notes"
                    placeholder="Contoh: Rumah warna hitam"
                    value={address.notes}
                    onChange={(event) => updateAddress('notes', event.target.value)}
                  />
                </label>
                <div className="address-actions">
                  <p
                    className={`address-message${addressMessageError ? ' is-error' : ''}`}
                    role="status"
                    aria-live="polite"
                  >
                    {addressMessage}
                  </p>
                  <button className="save-button" type="submit">
                    Simpan Alamat
                  </button>
                </div>
              </form>
            </section>

            <section className="method-section" aria-labelledby="method-title">
              <h2 id="method-title">Konfirmasi via WhatsApp</h2>
              <div className="payment-method is-selected">
                <span className="qris-icon" aria-hidden="true">
                  <svg viewBox="0 0 32 32" fill="none">
                    <path
                      d="M16 5.5a10.5 10.5 0 0 0-9 15.9L6 27l5.8-1a10.5 10.5 0 1 0 4.2-20.5Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                    <circle cx="12" cy="16" r="1.5" fill="currentColor" />
                    <circle cx="16" cy="16" r="1.5" fill="currentColor" />
                    <circle cx="20" cy="16" r="1.5" fill="currentColor" />
                  </svg>
                </span>
                <span className="method-copy">
                  <strong>Kirim pesanan langsung ke admin EaterSive</strong>
                  <small>
                    Rincian layanan, alamat, dan total otomatis ditulis ke chat WhatsApp. Admin
                    akan mengonfirmasi ketersediaan, jadwal penjemputan, dan pembayaran.
                  </small>
                </span>
              </div>
            </section>
          </div>

          <div className="payment-column">
            <div className="security-label">
              <span aria-hidden="true">♢</span> Langsung ke Admin
            </div>
            <section className="summary-card" aria-labelledby="summary-title">
              <div className="summary-heading">
                <h2 id="summary-title">Ringkasan Pesanan</h2>
                <p>Detail layanan yang telah Anda pilih</p>
              </div>
              <ul className="summary-items" aria-live="polite">
                {orderItems.map(({ service, quantity }) => (
                  <li className="summary-item" key={service.id}>
                    {service.thumbnail ? (
                      <img src={service.thumbnail} alt="" loading="lazy" />
                    ) : (
                      <span className="summary-item-placeholder" aria-hidden="true">
                        Foto
                      </span>
                    )}
                    <span className="summary-item-info">
                      <strong>
                        {quantity > 1 ? `${service.name} × ${quantity}` : service.name}
                      </strong>
                      <small>{service.description}</small>
                    </span>
                    <span className="summary-item-price">
                      {formatCurrency(service.price * quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              {orderItems.length === 0 && (
                <div className="summary-empty">
                  Pesanan belum tersedia. <Link to="/layanan">Pilih layanan</Link> terlebih
                  dahulu.
                </div>
              )}

              <div className="summary-breakdown">
                <div>
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
              </div>

              <div className="summary-total">
                <strong>Total Bayar</strong>
                <strong>{formatCurrency(subtotal)}</strong>
              </div>
              <button
                className="book-button"
                type="button"
                disabled={orderItems.length === 0}
                onClick={handleBooking}
              >
                Booking Sekarang
              </button>
              <p className="terms-note">
                Dengan mengklik tombol di atas, Anda menyetujui{' '}
                <Link to="/#faq">Syarat &amp; Ketentuan</Link>
                <br className="desktop-break" /> layanan EaterSive.
              </p>
              <p className="booking-message" role="status" aria-live="polite">
                {bookingMessage}
              </p>
            </section>

            <div className="payment-notes">
              <article>
                <span className="note-icon" aria-hidden="true">
                  ↺
                </span>
                <div>
                  <h3>Kebijakan Pembatalan</h3>
                  <p>
                    Pembatalan dapat dilakukan sebelum kurir kami menjemput sepatu Anda. Hubungi
                    admin melalui WhatsApp untuk perubahan atau pembatalan.
                  </p>
                </div>
              </article>
              <article>
                <span className="note-icon" aria-hidden="true">
                  ✓
                </span>
                <div>
                  <h3>Konfirmasi via WhatsApp</h3>
                  <p>
                    Admin akan mengonfirmasi ketersediaan layanan, jadwal penjemputan, dan
                    pembayaran lewat chat WhatsApp.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </div>
      </main>

      {confirmOpen && (
        <div
          className="booking-modal-backdrop"
          role="presentation"
          onClick={() => setConfirmOpen(false)}
        >
          <div
            className="booking-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-confirm-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="booking-confirm-title">Apakah Anda sudah yakin?</h2>
            <div className="booking-modal-summary">
              <div>
                <span>Subtotal</span>
                <strong>{formatCurrency(subtotal)}</strong>
              </div>
              <div className="booking-modal-total">
                <span>Total pembayaran</span>
                <strong>{formatCurrency(subtotal)}</strong>
              </div>
            </div>
            <p>
              Pastikan layanan dan alamat sudah benar. Pesanan akan dikirim ke WhatsApp admin
              EaterSive untuk dikonfirmasi.
            </p>
            <div className="booking-modal-actions">
              <button
                className="booking-modal-cancel"
                type="button"
                onClick={() => setConfirmOpen(false)}
              >
                Batal
              </button>
              <button
                className="booking-modal-confirm"
                type="button"
                autoFocus
                onClick={confirmBooking}
              >
                Ya, Kirim ke WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

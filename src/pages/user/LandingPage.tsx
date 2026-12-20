import { useEffect, useLayoutEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Brand from '../../components/shared/Brand';
import ImageCarousel from '../../components/shared/ImageCarousel';
import { buildWhatsAppUrl, GENERAL_CHAT_MESSAGE } from '../../lib/whatsapp';
import {
  LANDING_FAQS,
  LANDING_STEPS,
  LANDING_TESTIMONIALS,
  type LandingTestimonial,
} from '../../data/landingContent';
import '../../styles/landing.css';

const NAV_LINKS = [
  { href: '#layanan', label: 'Layanan' },
  { href: '#cara-kerja', label: 'Cara Kerja' },
  { href: '#member', label: 'Member' },
  { href: '#ulasan', label: 'Ulasan' },
  { href: '#faq', label: 'Pertanyaan' },
];

const HERO_IMAGES = [
  {
    src: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1100&q=90',
    alt: 'Sepatu sneaker yang bersih dan terawat',
    caption: 'Deep cleaning',
  },
  {
    src: 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1100&q=90',
    alt: 'Sneaker putih setelah perawatan',
    caption: 'Unyellowing',
  },
  {
    src: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1100&q=90',
    alt: 'Sepatu setelah hard cleaning',
    caption: 'Hard cleaning',
  },
];

const WHATSAPP_URL = buildWhatsAppUrl(GENERAL_CHAT_MESSAGE);

const STORE_ADDRESS = 'Jl. Gajah Mada Baru No. 135, Wonokromo, Surabaya';
const MAP_EMBED_URL =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3957.4680037847743!2d112.71874547496354!3d-7.30119959270644!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd7fbbdceff947f%3A0x6c7d71330fa17dca!2sEatersive%20Shoes%20(Cuci%20Sepatu%20Surabaya)!5e0!3m2!1sid!2sus!4v1796202658768!5m2!1sid!2sus';
const MAP_LINK = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(STORE_ADDRESS)}`;

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const testimonials: LandingTestimonial[] = LANDING_TESTIMONIALS;
  const location = useLocation();

  useEffect(() => {
    document.title = 'EaterSive — Kembalikan Kilau Sepatu Favorit Anda';
  }, []);

  useEffect(() => {
    if (!location.hash) return;
    const target = document.getElementById(location.hash.slice(1));
    target?.scrollIntoView({ behavior: 'smooth' });
  }, [location.hash]);

  /* Section muncul satu per satu saat masuk viewport, termasuk setelah klik nav. */
  useLayoutEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('#page-landing main > section'),
    );

    if (sections.length === 0) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    sections.forEach((section) => section.classList.add('scroll-reveal'));

    if (reduceMotion) {
      sections.forEach((section) => section.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' },
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div id="page-landing">
      <header className="site-header">
        <Brand label="EaterSive, ke beranda" />

        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
          onClick={() => setMenuOpen((isOpen) => !isOpen)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav
          className={`main-nav${menuOpen ? ' is-open' : ''}`}
          id="main-nav"
          aria-label="Navigasi utama"
        >
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} onClick={closeMenu}>
              {link.label}
            </a>
          ))}

          <div className="nav-account">
            <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" onClick={closeMenu}>
              WhatsApp
            </a>
          </div>
        </nav>

        <div className="header-actions">
          <a
            className="button button--small"
            href={WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
          >
            Chat WhatsApp
          </a>
        </div>
      </header>

      <main>
        <section className="hero section-wrap" id="beranda">
          <svg
            className="hero-curves"
            viewBox="0 0 760 200"
            fill="none"
            aria-hidden="true"
            focusable="false"
          >
            <path
              className="curve-primary"
              d="M-20 150C120 105 180 168 300 132S520 40 780 74"
              strokeLinecap="round"
            />
            <path
              className="curve-secondary"
              d="M-10 178C140 150 250 186 380 150S600 96 800 118"
              strokeLinecap="round"
            />
          </svg>
          <div className="hero-copy">
            <p className="eyebrow">Shoe care, made simple</p>
            <h1>
              Kembalikan Kilau <span>Sepatu Favorit</span> Anda Sekarang.
            </h1>
            <p className="hero-description">
              Layanan cuci, perbaikan, dan restorasi sepatu profesional di Surabaya.
            </p>
            <Link className="button hero-button" to="/layanan">
              Mulai Cuci Sepatu Sekarang
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="hero-visual">
            <div className="hero-orbit" />
            <ImageCarousel
              images={HERO_IMAGES}
              className="hero-carousel"
              autoPlay
              intervalMs={4000}
              ariaLabel="Galeri layanan EaterSive"
            />
            <div className="trust-card">
              <span className="trust-icon" aria-hidden="true">
                ✓
              </span>
              <span>
                <strong>Antar-Jemput</strong>
                <small>Sepatu dijemput dan diantar kembali</small>
              </span>
            </div>
            <span className="hero-note">
              Dirawat sepenuh hati <span aria-hidden="true">✳</span>
            </span>
          </div>
        </section>

        <section className="process section-wrap" id="cara-kerja">
          <div className="section-heading">
            <p className="eyebrow">Langkah mudah</p>
            <h2>Cara Kerja EaterSive</h2>
            <p>
              Proses pembersihan yang efisien dan profesional, mulai dari penjemputan hingga
              sepatu kembali ke tangan Anda.
            </p>
          </div>
          <div className="steps">
            {LANDING_STEPS.map((step) => (
              <article className="step" key={step.number}>
                <div className="step-icon" aria-hidden="true">
                  {step.icon}
                </div>
                <span className="step-number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="services" id="layanan">
          <div className="section-wrap services-inner">
            <div className="services-heading">
              <div>
                <p className="eyebrow eyebrow--light">Layanan kami</p>
                <h2>
                  Pilihan Perawatan Terbaik <span className="tag">Terpopuler</span>
                </h2>
              </div>
              <Link className="button button--light" to="/layanan">
                Lihat Semua Layanan <span aria-hidden="true">→</span>
              </Link>
            </div>
            <div className="service-grid">
              <Link className="service-card" to="/layanan">
                <img
                  src="https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=700&q=85"
                  alt="Sneaker putih setelah basic cleaning"
                 loading="lazy" decoding="async" />
                <span className="service-card-copy">
                  <strong>Basic Cleaning</strong>
                  <small>Untuk cuci luar dan dalam</small>
                </span>
              </Link>
              <Link className="service-card" to="/layanan">
                <img
                  src="https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=700&q=85"
                  alt="Sepatu setelah hard cleaning"
                 loading="lazy" decoding="async" />
                <span className="service-card-copy">
                  <strong>Hard Cleaning</strong>
                  <small>Untuk sepatu yang sudah dibersihkan</small>
                </span>
              </Link>
              <Link className="service-card" to="/layanan">
                <img
                  src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85"
                  alt="Perawatan khusus suede"
                 loading="lazy" decoding="async" />
                <span className="service-card-copy">
                  <strong>Suede Cleaning</strong>
                  <small>Treatment khusus sepatu kamu</small>
                </span>
              </Link>
              <Link className="service-card service-card--wide" to="/layanan">
                <img
                  src="https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=1200&q=85"
                  alt="Perawatan dan restorasi sneaker"
                 loading="lazy" decoding="async" />
                <span className="wide-overlay" />
                <span className="wide-copy">
                  <small>Additional care</small>
                  <strong>
                    Whitening
                    <br />
                    Leather
                    <br />
                    Unyellowing
                  </strong>
                </span>
                <span className="wide-label">AFTER REPAIR</span>
              </Link>
              <Link className="promo-card promo-card--repair" to="/layanan">
                <span className="promo-content">
                  <small>More treatment</small>
                  <strong>
                    Repaint
                    <br />
                    Reglue
                    <br />
                    Other
                  </strong>
                  <span>Sepatu kesayanganmu bisa kembali seperti baru.</span>
                  <b>
                    Shop now <span aria-hidden="true">→</span>
                  </b>
                </span>
                <img
                  src="https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?auto=format&fit=crop&w=900&q=85"
                  alt="Sepatu sneaker untuk layanan repaint dan reglue"
                 loading="lazy" decoding="async" />
              </Link>
              <Link className="promo-card promo-card--gear" to="/layanan">
                <span className="promo-content">
                  <small>Shoe &amp; gear cleaner service</small>
                  <strong>
                    Beyond
                    <br />
                    Sneakers
                  </strong>
                  <span>
                    Helm · Bag · Hat · Cap
                    <br />
                    Any Shoe
                  </span>
                </span>
                <img
                  src="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=85"
                  alt="Tas dan perlengkapan yang dapat dirawat"
                 loading="lazy" decoding="async" />
              </Link>
              <Link className="promo-card promo-card--delivery" to="/layanan">
                <span className="promo-content">
                  <small>Anywhere anytime</small>
                  <strong>
                    Delivery To
                    <br />
                    Your Place
                  </strong>
                  <span>Delivery services</span>
                </span>
                <span className="delivery-art" aria-hidden="true">
                  <svg viewBox="0 0 120 72" fill="none" focusable="false">
                    <line
                      x1="4"
                      y1="64"
                      x2="116"
                      y2="64"
                      stroke="currentColor"
                      strokeOpacity="0.15"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <line
                      x1="2"
                      y1="34"
                      x2="16"
                      y2="34"
                      stroke="#17d6e9"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <line
                      x1="8"
                      y1="44"
                      x2="18"
                      y2="44"
                      stroke="#17d6e9"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <rect
                      x="26"
                      y="14"
                      width="52"
                      height="38"
                      rx="4"
                      fill="#ffffff"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    />
                    <rect x="34" y="22" width="22" height="6" rx="3" fill="#17d6e9" />
                    <rect
                      x="34"
                      y="32"
                      width="34"
                      height="4"
                      rx="2"
                      fill="currentColor"
                      fillOpacity="0.18"
                    />
                    <path
                      d="M78 26h14l12 14v12H78V26Z"
                      fill="#17d6e9"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M84 31h8l7 8H84v-8Z"
                      fill="#eafaff"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                    <circle cx="42" cy="54" r="8" fill="currentColor" />
                    <circle cx="42" cy="54" r="3" fill="#ffffff" />
                    <circle cx="92" cy="54" r="8" fill="currentColor" />
                    <circle cx="92" cy="54" r="3" fill="#ffffff" />
                  </svg>
                </span>
              </Link>
            </div>
          </div>
        </section>

        <section className="member-section section-wrap" id="member">
          <div className="section-heading">
            <p className="eyebrow">Lebih hemat</p>
            <h2>Paket Member EaterSive</h2>
            <p>
              Berlangganan paket perawatan dan dapatkan diskon di setiap pesanan. Aktivasi
              dilakukan oleh admin melalui WhatsApp.
            </p>
          </div>
          <div className="member-empty">
            <p>
              Ingin bergabung sebagai member? Tanyakan paket dan diskon membership terbaru
              langsung ke admin EaterSive lewat WhatsApp.
            </p>
            <a className="button" href={WHATSAPP_URL} target="_blank" rel="noreferrer">
              Tanya Membership via WhatsApp
            </a>
          </div>
        </section>

        <section className="testimonials section-wrap" id="ulasan">
          <div className="section-heading">
            <p className="eyebrow">Apa kata mereka?</p>
            <h2>Testimoni Pelanggan</h2>
          </div>
          {testimonials.length > 0 ? (
            <div className="testimonial-grid">
              {testimonials.map((testimonial, index) => (
                <article className="testimonial" key={`${testimonial.name}-${index}`}>
                  <div className="stars" aria-label={`${testimonial.rating} dari 5 bintang`}>
                    {[1, 2, 3, 4, 5].map((value) => (
                      <span
                        key={value}
                        className={value <= testimonial.rating ? 'is-filled' : ''}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                  <blockquote>{testimonial.quote}</blockquote>
                  <div className="customer">
                    <img src={testimonial.avatar} alt=""  loading="lazy" decoding="async" />
                    <span>
                      <strong>{testimonial.name}</strong>
                      <small>{testimonial.role}</small>
                    </span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="testimonial-empty">
              Belum ada testimoni yang ditampilkan. Ulasan pelanggan akan muncul di sini setelah
              pesanan pertama selesai.
            </p>
          )}

          <div className="cta-banner" id="kontak">
            <h2>Sudah siap belum?</h2>
            <a
              className="button button--light"
              href={WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
            >
              Ayo Siappp <span aria-hidden="true">→</span>
            </a>
          </div>
        </section>

        <section className="faq section-wrap" id="faq">
          <div className="faq-intro">
            <p className="eyebrow">Pertanyaan umum</p>
            <h2>Masih Ada Pertanyaan?</h2>
            <p>
              Yuk, temukan jawaban untuk beberapa pertanyaan yang paling sering ditanyakan oleh
              pelanggan kami untuk memudahkan Anda.
            </p>
            <div className="support-card">
              <span className="support-icon" aria-hidden="true">
                ?
              </span>
              <strong>Hubungi dukungan kami</strong>
              <p>
                Customer service kami siap membantu Anda 24/7 jika ada kendala maupun pertanyaan
                di sini.
              </p>
              <a href={WHATSAPP_URL} target="_blank" rel="noreferrer">
                Chat di WhatsApp <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
          <div className="faq-list">
            {LANDING_FAQS.map((faq, index) => (
              <details
                className="faq-item"
                key={faq.question}
                open={openFaq === index}
                onToggle={(event) => {
                  if (event.currentTarget.open) setOpenFaq(index);
                  else setOpenFaq((current) => (current === index ? null : current));
                }}
              >
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="location section-wrap" id="lokasi" aria-labelledby="location-title">
          <div className="location-info">
            <p className="eyebrow">Lokasi kami</p>
            <h2 id="location-title">Mampir Langsung ke Workshop EaterSive</h2>
            <p>
              Ingin menyerahkan sepatu langsung atau berkonsultasi soal perawatan? Kunjungi
              workshop kami di pusat kota Surabaya.
            </p>
            <p className="location-address">
              <span aria-hidden="true">⌖</span>
              {STORE_ADDRESS}
            </p>
            <a
              className="button"
              href={MAP_LINK}
              target="_blank"
              rel="noreferrer"
            >
              Buka di Google Maps <span aria-hidden="true">→</span>
            </a>
          </div>
          <div className="location-map">
            <iframe
              src={MAP_EMBED_URL}
              title="Peta lokasi workshop EaterSive di Jl. Gajah Mada Baru No. 135, Surabaya"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </section>
      </main>

      <footer className="site-footer" id="footer">
        <div className="footer-main section-wrap">
          <div className="footer-about">
            <Brand label="EaterSive, ke beranda" />
            <p>
              Platform layanan cuci sepatu profesional terpercaya di Surabaya. Kami hadir untuk
              menjaga koleksi sepatu Anda tetap terlihat seperti baru.
            </p>
          </div>
          <div className="footer-column">
            <h2>Navigasi</h2>
            <a href="#layanan">Layanan</a>
            <a href="#cara-kerja">Cara Kerja</a>
            <a href="#ulasan">Testimoni</a>
            <a href="#faq">Pertanyaan</a>
            <a href="#lokasi">Lokasi</a>
          </div>
          <div className="footer-column">
            <h2>Bantuan &amp; Kebijakan</h2>
            <a href="#faq">Syarat &amp; Ketentuan</a>
            <a href="#faq">Kebijakan Privasi</a>
            <a href="#kontak">Pusat Bantuan</a>
            <Link to="/layanan">Layanan Kami</Link>
          </div>
          <div className="footer-column footer-contact">
            <h2>Hubungi Kami</h2>
            <p>
              ⌖ Jl. Gajah Mada Baru No. 135,
              <br />
              Wonokromo, Surabaya
            </p>
            <a href="tel:+6285730113687">⌕ +62 857-3011-3687</a>
            <a href="mailto:halo@eatersive.id">✉ halo@eatersive.id</a>
            <div className="social-links" aria-label="Media sosial">
              <a href="#footer" aria-label="Instagram">
                ◎
              </a>
              <a href="#footer" aria-label="Facebook">
                f
              </a>
              <a href="#footer" aria-label="TikTok">
                ♪
              </a>
            </div>
          </div>
        </div>
        <div className="footer-bottom section-wrap">
          <p>© {new Date().getFullYear()} EaterSive Indonesia. Seluruh hak cipta dilindungi.</p>
          <div>
            <a href="#footer">Privasi</a>
            <a href="#footer">Sitemap</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

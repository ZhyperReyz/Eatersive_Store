import { useState } from 'react';
import { Link } from 'react-router-dom';
import Brand from '../shared/Brand';
import { buildWhatsAppUrl, GENERAL_CHAT_MESSAGE } from '../../lib/whatsapp';
import '../../styles/user-header.css';

/**
 * Header bersama untuk halaman alur pemesanan (pilih layanan, pembayaran,
 * konfirmasi, pelacakan). Tidak ada login: semua bantuan lewat WhatsApp.
 */
export default function UserHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);
  const whatsappUrl = buildWhatsAppUrl(GENERAL_CHAT_MESSAGE);

  return (
    <header className="site-header user-header">
      <Brand label="EaterSive, beranda" />

      <button
        className="menu-toggle"
        type="button"
        aria-expanded={menuOpen}
        aria-controls="user-main-nav"
        aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
        onClick={() => setMenuOpen((isOpen) => !isOpen)}
      >
        <span />
        <span />
        <span />
      </button>

      <nav
        className={`main-nav${menuOpen ? ' is-open' : ''}`}
        id="user-main-nav"
        aria-label="Navigasi utama"
      >
        <Link to="/layanan" onClick={closeMenu}>
          Layanan
        </Link>
        <Link to="/#cara-kerja" onClick={closeMenu}>
          Cara Kerja
        </Link>
        <Link to="/#ulasan" onClick={closeMenu}>
          Ulasan
        </Link>
        <Link to="/#faq" onClick={closeMenu}>
          Pertanyaan
        </Link>

        <div className="nav-account">
          <a href={whatsappUrl} target="_blank" rel="noreferrer" onClick={closeMenu}>
            WhatsApp
          </a>
        </div>
      </nav>

      <div className="header-actions">
        <a
          className="button button--small"
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
        >
          Chat WhatsApp
        </a>
      </div>
    </header>
  );
}

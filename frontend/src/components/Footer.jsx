import { Link } from 'react-router-dom';
import { CAFE_INFO } from '../config/cafeInfo';

function Footer({ onReserveClick }) {
  return (
    <footer className="site-footer" style={{ position: 'relative', overflow: 'hidden', background: '#0B2827', borderTop: '2px solid rgba(250, 245, 239, 0.1)', marginTop: 40, color: '#FAF5EF' }}>
      {/* Ambient Botanical Brand Watermark Motif */}
      <div className="brand-watermark-dark footer-watermark" aria-hidden="true" />

      <div className="footer-grid">
        {/* Brand Information */}
        <div className="footer-brand" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 52, height: 52, borderRadius: '50%', overflow: 'hidden', flexShrink: 0, boxShadow: '0 4px 14px rgba(0,0,0,0.35)', background: '#FAF5EF' }}>
              <img 
                src="/images/brand/secondary-badge-light.png" 
                alt="The Moras Cafe Seal" 
                style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} 
              />
            </div>
            <div>
              <div className="footer-brand-name" style={{ color: 'var(--text-on-dark)', fontWeight: 700, fontSize: 'var(--fs-xl)' }}>The Moras Cafe</div>
              <small style={{ color: 'var(--text-gold)', letterSpacing: '0.3px', fontSize: 'var(--fs-xs)', fontWeight: 600 }}>Cafe, Coffee, Pure Veg</small>
            </div>
          </div>
          <p style={{ color: 'var(--text-on-dark-muted)', fontSize: 'var(--fs-sm)', lineHeight: 1.65, margin: 0, maxWidth: 320 }}>
            An open-air hangout spot on {CAFE_INFO.shortAddress} where freshly brewed robusta coffee, pure-vegetarian comfort food, and warm conversations come together.
          </p>
        </div>

        {/* Customer Navigation Links */}
        <div>
          <div className="footer-brand-name" style={{ marginBottom: 16, fontSize: 'var(--fs-sm)', color: 'var(--text-gold)', letterSpacing: '0.4px', fontWeight: 700 }}>
            Explore
          </div>
          <nav aria-label="Footer Navigation">
            <ul className="footer-links" style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <li>
                <Link to="/" style={{ color: 'var(--text-on-dark-muted)', textDecoration: 'none', fontSize: 'var(--fs-sm)', letterSpacing: '0.3px', transition: 'color 0.2s' }}>
                  Home
                </Link>
              </li>
              <li>
                <Link to="/menu" style={{ color: 'var(--text-on-dark-muted)', textDecoration: 'none', fontSize: 'var(--fs-sm)', letterSpacing: '0.3px', transition: 'color 0.2s' }}>
                  Our Menu
                </Link>
              </li>
              <li>
                <Link to="/about" style={{ color: 'var(--text-on-dark-muted)', textDecoration: 'none', fontSize: 'var(--fs-sm)', letterSpacing: '0.3px', transition: 'color 0.2s' }}>
                  The Story &amp; Philosophy
                </Link>
              </li>
              <li>
                <Link to="/reviews" style={{ color: 'var(--text-on-dark-muted)', textDecoration: 'none', fontSize: 'var(--fs-sm)', letterSpacing: '0.3px', transition: 'color 0.2s' }}>
                  Guest Reviews
                </Link>
              </li>
              <li>
                <Link to="/wallpapers" style={{ color: 'var(--text-on-dark-muted)', textDecoration: 'none', fontSize: 'var(--fs-sm)', letterSpacing: '0.3px', transition: 'color 0.2s' }}>
                  Brand Wallpapers
                </Link>
              </li>
              <li>
                <Link to="/moras-live" style={{ color: 'var(--text-on-dark-muted)', textDecoration: 'none', fontSize: 'var(--fs-sm)', letterSpacing: '0.3px', transition: 'color 0.2s' }}>
                  Moras Live
                </Link>
              </li>
              <li>
                <Link
                  to="/reserve"
                  style={{ color: 'var(--text-on-dark-muted)', textDecoration: 'none', fontSize: 'var(--fs-sm)', letterSpacing: '0.3px', transition: 'color 0.2s' }}
                  aria-label="Host Birthday Event"
                >
                  Host Birthday (₹199)
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        {/* Cafe Details */}
        <div>
          <div className="footer-brand-name" style={{ marginBottom: 16, fontSize: 'var(--fs-sm)', color: 'var(--text-gold)', letterSpacing: '0.4px', fontWeight: 700 }}>
            Cafe Info
          </div>
          <ul className="footer-info-list" style={{ padding: 0, margin: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <li style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-on-dark-muted)' }}>
              <strong style={{ color: 'var(--text-on-dark)', display: 'block', marginBottom: 4 }}>Operating Hours:</strong>
              <div>Open Daily, 10:00 AM – 10:30 PM</div>
            </li>
            <li style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-on-dark-muted)' }}>
              <strong style={{ color: 'var(--text-on-dark)', display: 'block', marginBottom: 4 }}>Address:</strong>
              <div style={{ lineHeight: 1.5 }}>
                <a 
                  href={CAFE_INFO.mapsPlaceUrl}
                  target="_blank" 
                  rel="noreferrer" 
                  style={{ color: 'var(--text-on-dark-muted)', textDecoration: 'none' }}
                >
                  {CAFE_INFO.fullAddress}
                </a>
              </div>
            </li>
            <li style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-on-dark-muted)' }}>
              <strong style={{ color: 'var(--text-on-dark)', display: 'block', marginBottom: 4 }}>Reservations &amp; Enquiries:</strong>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <a href={CAFE_INFO.phoneHref} style={{ color: 'var(--text-gold)', textDecoration: 'none', fontWeight: 700, fontSize: 'var(--fs-base)' }}>
                  {CAFE_INFO.phoneDisplay}
                </a>
                <a href={CAFE_INFO.emailHref} style={{ color: 'var(--text-on-dark-muted)', textDecoration: 'none', fontSize: 'var(--fs-sm)' }}>
                  {CAFE_INFO.email}
                </a>
              </div>
            </li>
          </ul>
        </div>
      </div>

      {/* Footer Bottom Utility & Credits */}
      <div className="footer-bottom" style={{ display: 'flex', flexDirection: 'column', gap: 10, borderTop: 'none', paddingTop: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, width: '100%' }}>
          <div style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-on-dark-muted)' }}>
            © {new Date().getFullYear()} The Moras Cafe. All rights reserved.
            <span style={{ margin: '0 8px', opacity: 0.4 }}>|</span>
            <Link to="/privacy" style={{ color: 'var(--text-on-dark-muted)', textDecoration: 'underline' }}>Privacy Policy</Link>
            <span style={{ margin: '0 8px', opacity: 0.4 }}>|</span>
            <Link to="/terms" style={{ color: 'var(--text-on-dark-muted)', textDecoration: 'underline' }}>Terms of Service</Link>
            <span style={{ margin: '0 8px', opacity: 0.4 }}>|</span>
            <Link to="/admin" style={{ color: 'var(--text-on-dark-muted)', textDecoration: 'underline', opacity: 0.85 }}>Staff Portal</Link>
          </div>
          <div className="footer-action-pills" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <a 
              href={CAFE_INFO.whatsappHref}
              target="_blank" 
              rel="noreferrer" 
              className="footer-pill-btn" 
              aria-label="WhatsApp The Moras Cafe"
            >
              WhatsApp ↗
            </a>
            <a 
              href={CAFE_INFO.instagramUrl}
              target="_blank" 
              rel="noreferrer" 
              className="footer-pill-btn" 
              aria-label="Instagram page"
            >
              Instagram ↗
            </a>
          </div>
        </div>

        {/* Discreet developer attribution on secondary subline */}
        <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-on-dark-muted)', opacity: 0.8, textAlign: 'left' }}>
          Crafted with care by <strong>Rakesh Desai</strong> (<a href="https://github.com/imrakeshdesai-art" target="_blank" rel="noreferrer" style={{ color: 'var(--text-on-dark-muted)', textDecoration: 'underline' }}>GitHub</a> / <a href="https://www.instagram.com/imrakeshdesai_/" target="_blank" rel="noreferrer" style={{ color: 'var(--text-on-dark-muted)', textDecoration: 'underline' }}>Instagram</a>)
        </div>
      </div>
    </footer>
  );
}

export default Footer;

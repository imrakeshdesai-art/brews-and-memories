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
              <div className="footer-brand-name" style={{ color: 'var(--text-on-dark)', fontWeight: 800, fontSize: 'var(--fs-xl)' }}>The Moras Cafe</div>
              <small style={{ color: 'var(--text-gold)', letterSpacing: 1.2, textTransform: 'uppercase', fontSize: 'var(--fs-xs)', fontWeight: 700 }}>Cafe · Coffee · Pure Veg</small>
            </div>
          </div>
          <p style={{ color: 'var(--text-on-dark-muted)', fontSize: 'var(--fs-sm)', lineHeight: 1.65, margin: 0, maxWidth: 320 }}>
            A neighborhood sanctuary on {CAFE_INFO.shortAddress} where freshly brewed robusta coffee, pure-vegetarian comfort food, and warm conversations come together.
          </p>
        </div>

        {/* Customer Navigation Links */}
        <div>
          <div className="footer-brand-name" style={{ marginBottom: 16, fontSize: 'var(--fs-sm)', color: 'var(--text-gold)', textTransform: 'uppercase', letterSpacing: '1.5px', fontWeight: 800 }}>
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
                  Our Menu (50+ Items)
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
                  Brand Wallpapers (HD)
                </Link>
              </li>
              <li>
                <Link to="/#location" style={{ color: 'var(--text-on-dark-muted)', textDecoration: 'none', fontSize: 'var(--fs-sm)', letterSpacing: '0.3px', transition: 'color 0.2s' }}>
                  Find Location
                </Link>
              </li>
              <li>
                <Link to="/moras-live" style={{ color: 'var(--text-on-dark-muted)', textDecoration: 'none', fontSize: 'var(--fs-sm)', letterSpacing: '0.3px', transition: 'color 0.2s' }}>
                  Moras Live
                </Link>
              </li>
              <li>
                <button 
                  onClick={onReserveClick} 
                  style={{ color: 'var(--text-on-dark-muted)', textDecoration: 'none', fontSize: 'var(--fs-sm)', background: 'none', border: 'none', padding: 0, cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit', letterSpacing: '0.3px', transition: 'color 0.2s' }}
                  aria-label="Host Birthday Event popup"
                >
                  Host Birthday (₹199)
                </button>
              </li>
            </ul>
          </nav>
        </div>

        {/* Cafe Details */}
        <div>
          <div className="footer-brand-name" style={{ marginBottom: 16, fontSize: 'var(--fs-sm)', color: 'var(--text-gold)', textTransform: 'uppercase', letterSpacing: '1.5px', fontWeight: 800 }}>
            Cafe Info
          </div>
          <ul className="footer-info-list" style={{ padding: 0, margin: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <li style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-on-dark-muted)' }}>
              <strong style={{ color: 'var(--text-on-dark)', display: 'block', marginBottom: 4 }}>Operating Hours:</strong>
              <div>Open Daily · 10:00 AM – 10:30 PM</div>
            </li>
            <li style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-on-dark-muted)' }}>
              <strong style={{ color: 'var(--text-on-dark)', display: 'block', marginBottom: 4 }}>Address:</strong>
              <div style={{ lineHeight: 1.5 }}>
                <a 
                  href="https://www.google.com/maps/place/The+Moras+Cafe/@16.8637374,75.7159199,17z/data=!4m6!3m5!1s0x3bc65571521cbf25:0x8c034c8193bdc099!8m2!3d16.8637374!4d75.7159199!16s%2Fg%2F11ypw9h6gl" 
                  target="_blank" 
                  rel="noreferrer" 
                  style={{ color: 'var(--text-on-dark-muted)', textDecoration: 'none' }}
                >
                  At Udayshree Sports Academy, Solapur Rd, Adarsh Nagar, Vijayapura, KA 586103
                </a>
              </div>
            </li>
            <li style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-on-dark-muted)' }}>
              <strong style={{ color: 'var(--text-on-dark)', display: 'block', marginBottom: 4 }}>Reservations &amp; Enquiries:</strong>
              <div>
                <a href="tel:+919071313030" style={{ color: 'var(--text-gold)', textDecoration: 'none', fontWeight: 700, fontSize: 'var(--fs-base)' }}>
                  +91 90713 13030
                </a>
              </div>
            </li>
          </ul>
        </div>
      </div>

      {/* Footer Bottom Utility & Credits */}
      <div className="footer-bottom" style={{ display: 'flex', flexDirection: 'column', gap: 10, borderTop: '1px solid rgba(250, 245, 239, 0.08)', paddingTop: 20 }}>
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
              href="https://www.instagram.com/themorascafe/" 
              target="_blank" 
              rel="noreferrer" 
              className="footer-pill-btn" 
              aria-label="Instagram page"
            >
              Instagram ↗
            </a>
            <a 
              href="tel:+919071313030" 
              className="footer-pill-btn gold" 
              aria-label="Call Phone"
            >
              📞 Call Us
            </a>
          </div>
        </div>

        {/* Discreet developer attribution on secondary subline */}
        <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-on-dark-muted)', opacity: 0.8, textAlign: 'left' }}>
          Crafted with care by <strong>Rakesh Desai</strong> (<a href="https://github.com/imrakeshdesai-art" target="_blank" rel="noreferrer" style={{ color: 'var(--text-on-dark-muted)', textDecoration: 'underline' }}>GitHub</a> · <a href="https://www.instagram.com/imrakeshdesai/" target="_blank" rel="noreferrer" style={{ color: 'var(--text-on-dark-muted)', textDecoration: 'underline' }}>Instagram</a>)
        </div>
      </div>
    </footer>
  );
}

export default Footer;

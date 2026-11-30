import { useEffect, useRef, useState } from 'react';
import useSEO from '../hooks/useSEO';
import Breadcrumbs from '../components/Breadcrumbs';
import { CAFE_INFO } from '../config/cafeInfo';

const rawWidgetUrl = (import.meta.env.VITE_INSTAGRAM_WIDGET_URL || '').trim();
const DEPRECATED_ELFSIGHT_IDS = new Set(['b16a01b6-838f-4360-88fc-9a34d2927446']);
const instagramWidgetUrl = DEPRECATED_ELFSIGHT_IDS.has(rawWidgetUrl) ? '' : rawWidgetUrl;

const INSTAGRAM_POSTS = [
  {
    username: 'themorascafe',
    initials: 'MC',
    image: '/images/instagram/espresso_bar_daytime.webp',
    caption: 'Freshly pulled robusta espresso, Monin craft syrups, and sunlit garden seating. ☕🌿\nStop by our outdoor coffee & mocktail bar on Solapur Rd, Vijayapura.\n#themorascafe #espressobar #vijayapuracafe #gardencafe',
    likes: 382,
    comments: 29,
    date: 'Nov 28, 2026',
    postUrl: 'https://www.instagram.com/themorascafe/'
  },
  {
    username: 'themorascafe',
    initials: 'MC',
    image: '/images/instagram/pizza_mojitos_flatlay.webp',
    caption: 'Wood-board baked pizza paired with chilled Berry & Blue Lagoon mojitos. 🍕🧊\nFreshly prepared to order every day from 10 AM – 10:30 PM.\n#themorascafe #pizzalovers #mocktails #vijayapura',
    likes: 419,
    comments: 37,
    date: 'Nov 24, 2026',
    postUrl: 'https://www.instagram.com/themorascafe/'
  },
  {
    username: 'themorascafe',
    initials: 'MC',
    image: '/images/instagram/iced_coffee_smoothie_bowl.webp',
    caption: 'Iced black brew & a fresh fruit-and-nut smoothie bowl under the morning sun. ☀️🥣\n#themorascafe #icedcoffee #smoothiebowl #vijayapura',
    likes: 341,
    comments: 24,
    date: 'Nov 19, 2026',
    postUrl: 'https://www.instagram.com/themorascafe/'
  },
  {
    username: 'themorascafe',
    initials: 'MC',
    image: '/images/instagram/whipped_cold_coffee.webp',
    caption: 'Evening cold coffee topped with whipped cream & chocolate drizzle. 🍫✨\n#themorascafe #coldcoffee #nightvibes #vijayapura',
    likes: 396,
    comments: 31,
    date: 'Nov 14, 2026',
    postUrl: 'https://www.instagram.com/themorascafe/'
  },
  {
    username: 'themorascafe',
    initials: 'MC',
    image: '/images/instagram/berry_blue_mojitos.webp',
    caption: 'Refreshing mint-garnished coolers & pizza — your afternoon table is ready. 🍋🌿\n#themorascafe #mojitos #afternoons #vijayapura',
    likes: 318,
    comments: 22,
    date: 'Nov 10, 2026',
    postUrl: 'https://www.instagram.com/themorascafe/'
  },
  {
    username: 'themorascafe',
    collaborators: 'and guests',
    initials: 'MC',
    image: '/images/instagram/cafe_chess_board.webp',
    caption: 'Checkmate & Cold Coffee ♟️☕\nSlow down, unplug from screens, and challenge your friends to classic chess. Curated tabletop games are always free for every table at The Moras Cafe.\n📍 Solapur Rd, Vijayapura\n#themorascafe #chesscafe #slowliving #boardgames #vijayapura',
    likes: 428,
    comments: 39,
    date: 'Jun 12, 2026',
    postUrl: 'https://www.instagram.com/themorascafe/'
  },
  {
    username: 'themorascafe',
    initials: 'MC',
    image: '/images/instagram/garden_night_seating.webp',
    caption: 'Quiet corners, gentle night breezes, and warm pendant lights. ✨🌿\nYour little open-air sanctuary on Solapur Rd, Vijayapura is prepared for your evening conversations.\n📍 Solapur Rd, Vijayapura\n#themorascafe #gardencafe #nightvibes #vijayapuracity',
    likes: 485,
    comments: 57,
    date: 'Jun 10, 2026',
    postUrl: 'https://www.instagram.com/themorascafe/'
  },
  {
    username: 'hightide.sagar',
    collaborators: 'and 2 others',
    initials: 'HS',
    image: '/images/instagram/hightide_sagar.webp',
    caption: '☕️The Moras Cafe✨ #newcafe in ❤️🔥VIJAYAPUR ♥️\n\nLocation - Infront of the Udayshree sports academy Solapur road vijayapur\n\nThank you♥️ @guruprasad_27 for helping me in the shoot📸\n\n#hightidesagar #bijapur #bijapurmerijaan #karnataka #vijayapur #kannada #india #cafe #newcafe #food #bijapurfoodwalks #Bijapurfood #bijapurcafes',
    likes: 412,
    comments: 63,
    date: 'May 20, 2026',
    postUrl: 'https://www.instagram.com/reels/DQ05-lUDzup/'
  },
  {
    username: 'behind_ourlens_06',
    initials: 'BO',
    image: '/images/instagram/behind_ourlens_06.webp',
    caption: '🌸🎀💕🫧#explorepage #cafe #reelsindia #girlgang #cafedate',
    likes: 245,
    comments: 34,
    date: 'May 18, 2026',
    postUrl: 'https://www.instagram.com/reels/DXb9UdHj9jh/'
  },
  {
    username: 'manju.duddagi',
    collaborators: 'and 1 other',
    initials: 'MD',
    image: '/images/instagram/manju_duddagi.webp',
    caption: 'A magical evening at The Moras Cafe! ✨\nRobusta coffee, garden vibes, and unforgettable memories ☕💛\n📍Visit us on Solapur Rd, Vijayapura!\n#themorascafe #vijayapuracafe #gardenvibes #coffeeandstories',
    likes: 356,
    comments: 52,
    date: 'May 08, 2026',
    postUrl: 'https://www.instagram.com/reels/DQssSCUibgo/'
  },
  {
    username: 'mahantesh_loni',
    collaborators: 'and 1 other',
    initials: 'ML',
    image: '/images/instagram/mahantesh_loni.webp',
    caption: '#cafe #coffeelover #pizza',
    likes: 294,
    comments: 21,
    date: 'Apr 24, 2026',
    postUrl: 'https://www.instagram.com/reel/DXlAGMzkX4g/?igsh=aXhkN3NlOWlxMXVo'
  },
  {
    username: 'foodieme_5',
    initials: 'FM',
    image: '/images/instagram/foodieme_5.webp',
    caption: 'Hot dog.. coffee.... and vibes...☕️\n📍The Moras Cafe\n\n#winter#food#hotdog#coffee',
    likes: 312,
    comments: 48,
    date: 'May 05, 2026',
    postUrl: 'https://www.instagram.com/p/DSHhXKkDakg/?igsh=ZXNkZnRqbjkxanFi'
  }
];

export default function Moments() {
  useSEO({
    title: 'Moments',
    description: 'See the customer moments, photos, and Instagram gallery from The Moras Cafe on Solapur Rd, Vijayapura. Share your cozy cafe memories with us.'
  });

  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState('');
  const [lightboxCaption, setLightboxCaption] = useState('');
  const [widgetFailed, setWidgetFailed] = useState(false);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    let timerId = null;
    let fallbackTimer = null;

    if (instagramWidgetUrl && !instagramWidgetUrl.startsWith('http')) {
      const initElfsight = () => {
        timerId = setTimeout(() => {
          try {
            if (window.ElfsightPlatform) {
              if (typeof window.ElfsightPlatform.init === 'function') {
                window.ElfsightPlatform.init();
              } else if (typeof window.ElfsightPlatform.renderComponents === 'function') {
                window.ElfsightPlatform.renderComponents();
              }
            }
          } catch {
            setWidgetFailed(true);
          }
        }, 100);

        fallbackTimer = setTimeout(() => {
          const el = document.querySelector(`.elfsight-app-${instagramWidgetUrl}`);
          if (el && el.querySelector('.spinner')) {
            setWidgetFailed(true);
          }
        }, 4500);
      };

      let script = document.querySelector('script[src*="elfsight.com/platform/platform.js"]');
      if (!script) {
        script = document.createElement('script');
        script.src = 'https://static.elfsight.com/platform/platform.js';
        script.async = true;
        script.defer = true;
        script.setAttribute('data-use-service-core', '');
        script.onload = initElfsight;
        script.onerror = () => setWidgetFailed(true);
        document.body.appendChild(script);
      } else {
        if (window.ElfsightPlatform) {
          initElfsight();
        } else {
          script.addEventListener('load', initElfsight);
        }
      }
    }

    return () => {
      if (timerId) clearTimeout(timerId);
      if (fallbackTimer) clearTimeout(fallbackTimer);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isLightboxOpen) {
        setIsLightboxOpen(false);
      }
    };

    if (isLightboxOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => {
        if (closeBtnRef.current) {
          closeBtnRef.current.focus();
        }
      });
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isLightboxOpen]);

  const handleOpenLightbox = (url, caption) => {
    setLightboxImage(url);
    setLightboxCaption(caption);
    setIsLightboxOpen(true);
  };

  return (
    <div style={{ background: 'var(--cream-light)', minHeight: '100vh', paddingBottom: '40px' }}>
      {/* HEADER SECTION */}
      <section style={{ 
        backgroundImage: 'linear-gradient(rgba(15, 61, 62, 0.82), rgba(15, 61, 62, 0.92)), url("/ambiance.webp")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: 'var(--cream)',
        padding: '120px 20px 60px',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <div style={{ marginBottom: 16 }}>
            <Breadcrumbs items={[{ label: 'Home', path: '/' }, { label: 'Moments Gallery' }]} variant="dark" />
          </div>
          <span style={{ 
            color: '#fbbf24', 
            textTransform: 'uppercase', 
            letterSpacing: '2px', 
            fontSize: '0.85rem', 
            fontWeight: 800, 
            display: 'block',
            marginBottom: '8px'
          }}>
            Guest Moments &amp; Vibes
          </span>
          <h1 style={{ 
            fontFamily: "'Playfair Display', serif", 
            fontSize: 'clamp(2.1rem, 5vw, 3rem)', 
            color: 'var(--cream)', 
            margin: '0 0 16px',
            fontWeight: 700 
          }}>
            Share Your <span style={{ color: '#fbbf24', fontFamily: "'Dancing Script', cursive" }}>Moments</span>
          </h1>
          <div style={{ width: '60px', height: '3px', background: '#fbbf24', margin: '0 auto 20px' }} />
          <p style={{ 
            fontSize: 'clamp(0.95rem, 2vw, 1.1rem)', 
            color: 'rgba(245, 230, 200, 0.85)', 
            lineHeight: 1.6, 
            margin: 0,
            maxWidth: '650px',
            marginLeft: 'auto',
            marginRight: 'auto'
          }}>
            Tag us <a href="https://www.instagram.com/themorascafe/" target="_blank" rel="noreferrer" style={{ color: '#fbbf24', fontWeight: 700, textDecoration: 'none' }}>@themorascafe</a> on Instagram to get featured on our board!
          </p>
        </div>
      </section>

      {/* CUSTOMER MOMENTS GALLERY */}
      <section className="section" style={{ padding: '60px 20px 40px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '36px' }}>
            <span style={{ background: 'rgba(15, 61, 62, 0.08)', color: 'var(--green)', padding: '6px 16px', borderRadius: '20px', fontSize: '0.82rem', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              📸 Customer Moments Board
            </span>
            <p style={{ margin: '8px 0 0', fontSize: '0.82rem', color: 'var(--text-light)' }}>
              Click on any image to view details and full description.
            </p>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 24 }}>
            {INSTAGRAM_POSTS.map((post, index) => (
              <div 
                key={index} 
                className="card"
                style={{
                  padding: 0,
                  borderRadius: 12,
                  overflow: 'hidden',
                  background: 'var(--white)',
                  border: '1px solid var(--cream-dark)',
                  boxShadow: 'var(--shadow)',
                  display: 'flex',
                  flexDirection: 'column',
                  cursor: 'default'
                }}
              >
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderBottom: '1px solid var(--cream-light)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ 
                      width: 28, 
                      height: 28, 
                      borderRadius: '50%', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      background: `hsl(${(index * 75) % 360}, 60%, 40%)`, 
                      color: '#fff', 
                      fontWeight: 700, 
                      fontSize: '0.72rem'
                    }}>
                      {post.initials}
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.8rem', color: 'var(--green)', lineHeight: 1.1, display: 'flex', alignItems: 'baseline', gap: 4, flexWrap: 'wrap' }}>
                        {post.username}
                        {post.collaborators && (
                          <span style={{ fontWeight: 400, color: 'var(--text-light)', fontSize: '0.68rem' }}>
                            {post.collaborators}
                          </span>
                        )}
                      </div>
                      <small style={{ fontSize: '0.65rem', color: 'var(--text-light)', display: 'block', marginTop: 1 }}>Vijayapura, Karnataka</small>
                    </div>
                  </div>
                  <span style={{ fontSize: '1rem', color: '#c13584' }}>📸</span>
                </div>

                {/* Image */}
                <div 
                  style={{ height: 200, overflow: 'hidden', position: 'relative', cursor: 'pointer' }}
                  onClick={() => handleOpenLightbox(post.image, post.caption)}
                  title="Click to view closeup"
                >
                  <img 
                    src={post.image} 
                    alt={post.caption} 
                    loading="lazy" 
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
                    onMouseEnter={(e) => e.target.style.transform = 'scale(1.04)'}
                    onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                  />
                </div>

                {/* Footer / Caption */}
                <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8, flexGrow: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--cream-light)', paddingBottom: 8 }}>
                    <div style={{ display: 'flex', gap: 10, fontSize: '0.78rem', fontWeight: 800, color: 'var(--green)' }}>
                      <span>❤️ {post.likes}</span>
                      <span>💬 {post.comments}</span>
                    </div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-light)', fontWeight: 600 }}>{post.date}</span>
                  </div>
                  <p style={{ 
                    fontSize: '0.8rem', 
                    color: 'var(--text-light)', 
                    lineHeight: 1.45, 
                    margin: 0, 
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    flexGrow: 1 
                  }}>
                    <strong style={{ color: 'var(--green)', marginRight: 6 }}>{post.username}</strong>
                    {post.caption}
                  </p>
                  <div style={{ marginTop: 'auto', paddingTop: 4 }}>
                    <a 
                      href={post.postUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        display: 'block',
                        textAlign: 'center',
                        padding: '8px',
                        borderRadius: 8,
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        textDecoration: 'none',
                        color: '#c13584',
                        border: '1px solid #c13584',
                        background: 'transparent',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = '#c13584';
                        e.currentTarget.style.color = '#fff';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.color = '#c13584';
                      }}
                    >
                      🔗 View Original Post
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* OFFICIAL INSTAGRAM WIDGET SECTION */}
      <section className="section" style={{ padding: '60px 20px', borderTop: '2px solid var(--cream-dark)', background: 'var(--white)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', textAlign: 'center' }}>
          <span style={{ 
            color: 'var(--green)', 
            textTransform: 'uppercase', 
            letterSpacing: '2px', 
            fontSize: '0.85rem', 
            fontWeight: 800, 
            display: 'block',
            marginBottom: '8px'
          }}>
            Follow Our Café
          </span>
          <h2 style={{ 
            fontFamily: "'Playfair Display', serif", 
            fontSize: 'clamp(1.8rem, 4vw, 2.4rem)', 
            color: 'var(--green)', 
            margin: '0 0 16px',
            fontWeight: 700 
          }}>
            Connect on Instagram
          </h2>
          <div style={{ width: '50px', height: '3px', background: 'var(--green)', margin: '0 auto 24px' }} />
          <p style={{ 
            fontSize: '0.95rem', 
            color: 'var(--text-light)', 
            lineHeight: 1.6, 
            margin: '0 0 32px',
            maxWidth: '600px',
            marginLeft: 'auto',
            marginRight: 'auto'
          }}>
            Check out our official page <a href="https://www.instagram.com/themorascafe/" target="_blank" rel="noreferrer" style={{ color: 'var(--green)', fontWeight: 800, textDecoration: 'none' }}>@themorascafe</a> for daily specials, new menu launches, and beautiful stories!
          </p>

          <div style={{ 
            background: 'var(--cream-light)', 
            borderRadius: 16, 
            overflow: 'hidden', 
            boxShadow: 'var(--shadow-sm)', 
            border: '1px solid var(--cream-dark)', 
            padding: '28px 20px'
          }}>
            {instagramWidgetUrl.startsWith('http') ? (
              <iframe 
                src={instagramWidgetUrl}
                scrolling="no" 
                allowtransparency="true" 
                style={{ width: '100%', border: '0', overflow: 'hidden', minHeight: '650px', display: 'block' }}
                title="Official Instagram Feed Widget"
              />
            ) : instagramWidgetUrl && !widgetFailed ? (
              <div className={`elfsight-app-${instagramWidgetUrl}`}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '300px', color: 'var(--text-light)' }}>
                  <span className="spinner" style={{
                    width: 32,
                    height: 32,
                    border: '3px solid rgba(15, 61, 62, 0.1)',
                    borderTop: '3px solid var(--green)',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite',
                    marginBottom: 16
                  }} />
                  <p style={{ margin: 0, fontWeight: 700, color: 'var(--green)', fontSize: '0.9rem' }}>Loading Official Instagram Feed...</p>
                  <p style={{ margin: '4px 0 0', fontSize: '0.78rem', color: 'var(--text-light)' }}>Connected to @themorascafe</p>
                </div>
              </div>
            ) : (
              <div className="instagram-fallback-panel" style={{ maxWidth: 640, margin: '0 auto', padding: '12px 8px', textAlign: 'center' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 24 }}>
                  {INSTAGRAM_POSTS.slice(0, 4).map((post, idx) => (
                    <a
                      key={idx}
                      href={post.postUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        display: 'block',
                        aspectRatio: '1 / 1',
                        borderRadius: 12,
                        overflow: 'hidden',
                        border: '1px solid var(--cream-dark)'
                      }}
                    >
                      <img
                        src={post.image}
                        alt={`${post.username} at The Moras Cafe`}
                        loading="lazy"
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                    </a>
                  ))}
                </div>
                <p style={{ margin: '0 0 18px', fontSize: '0.95rem', color: 'var(--text-light)', lineHeight: 1.6 }}>
                  See evening open-stage reels, freshly pulled robusta brews, and table memories directly on Instagram.
                </p>
                <a
                  href={CAFE_INFO.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-editorial-primary"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}
                >
                  <span>Follow {CAFE_INFO.instagramHandle} on Instagram</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* LIGHTBOX FOR CLOSEUP IMAGES */}
      {isLightboxOpen && (
        <div
          className="moments-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Customer moment closeup"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(9, 40, 41, 0.92)',
            zIndex: 6500,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16
          }}
          onClick={() => setIsLightboxOpen(false)}
        >
          <div
            className="moments-lightbox-dialog"
            style={{
              maxWidth: 560,
              width: '100%',
              maxHeight: '90vh',
              background: 'var(--white)',
              borderRadius: 16,
              overflow: 'hidden',
              boxShadow: 'var(--shadow-lg)',
              display: 'flex',
              flexDirection: 'column'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{
              position: 'relative',
              background: '#092829',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              maxHeight: '62vh',
              overflow: 'hidden',
              flexShrink: 0
            }}>
              <img
                src={lightboxImage}
                alt="The Moras Cafe guest moment"
                style={{ width: '100%', maxHeight: '62vh', objectFit: 'contain', display: 'block' }}
              />
              <button
                ref={closeBtnRef}
                type="button"
                aria-label="Close closeup view (Esc)"
                title="Close (Esc)"
                onClick={() => setIsLightboxOpen(false)}
                style={{
                  position: 'absolute',
                  top: 12,
                  right: 12,
                  background: 'rgba(9, 40, 41, 0.85)',
                  border: '1px solid rgba(250, 245, 239, 0.35)',
                  color: '#FAF5EF',
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 2
                }}
              >
                ✕
              </button>
            </div>
            <div style={{ padding: '16px 20px', overflowY: 'auto', flex: '1 1 auto' }}>
              <p style={{ fontSize: '0.88rem', lineHeight: 1.6, color: 'var(--text)', margin: 0, whiteSpace: 'pre-wrap' }}>
                {lightboxCaption}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

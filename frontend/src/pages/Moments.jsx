import { useEffect, useRef, useState } from 'react';
import useSEO from '../hooks/useSEO';
import Breadcrumbs from '../components/Breadcrumbs';
import { MenuLineIcon } from '../components/MenuIcons';
import { CAFE_INFO } from '../config/cafeInfo';

const CURATED_MOMENTS = [
  {
    sourceType: 'cafe',
    sourceLabel: 'Café Photography',
    credit: '@themorascafe',
    image: '/images/instagram/garden_night_seating.webp',
    title: 'Evening Garden Canopy',
    caption:
      'Quiet corners, gentle night breezes, and warm pendant lights at our open-air garden on Solapur Rd, Vijayapura.',
    postUrl: 'https://www.instagram.com/themorascafe/',
    featured: true,
  },
  {
    sourceType: 'cafe',
    sourceLabel: 'Café Photography',
    credit: '@themorascafe',
    image: '/images/instagram/cafe_chess_board.webp',
    title: 'Checkmate & Cold Coffee',
    caption:
      'Slow down, unplug from screens, and challenge your friends to classic wooden chess — complimentary for every table.',
    postUrl: 'https://www.instagram.com/themorascafe/',
  },
  {
    sourceType: 'guest',
    sourceLabel: 'Guest Feature',
    credit: '@hightide.sagar',
    image: '/images/instagram/hightide_sagar.webp',
    title: 'Solapur Rd Courtyard Tour',
    caption:
      'The Moras Cafe in Vijayapura — opposite Udayshree Sports Academy on Solapur Rd.',
    postUrl: 'https://www.instagram.com/reels/DQ05-lUDzup/',
  },
  {
    sourceType: 'guest',
    sourceLabel: 'Guest Feature',
    credit: '@behind_ourlens_06',
    image: '/images/instagram/behind_ourlens_06.webp',
    title: 'Friends & Coffee Afternoons',
    caption: 'Weekend catch-ups, iced brews, and sunlit courtyard tables.',
    postUrl: 'https://www.instagram.com/reels/DXb9UdHj9jh/',
  },
  {
    sourceType: 'guest',
    sourceLabel: 'Guest Feature',
    credit: '@manju.duddagi',
    image: '/images/instagram/manju_duddagi.webp',
    title: 'The Mural Patio',
    caption: 'Robusta coffee, garden greenery, and evening conversations at the coffee mural wall.',
    postUrl: 'https://www.instagram.com/reels/DQssSCUibgo/',
  },
  {
    sourceType: 'guest',
    sourceLabel: 'Guest Feature',
    credit: '@mahantesh_loni',
    image: '/images/instagram/mahantesh_loni.webp',
    title: 'Twilight Dreamcatcher Lawn',
    caption: 'Coffee, freshly baked pizza, and golden twilight across the outdoor seating.',
    postUrl: 'https://www.instagram.com/reel/DXlAGMzkX4g/?igsh=aXhkN3NlOWlxMXVo',
  },
  {
    sourceType: 'guest',
    sourceLabel: 'Guest Feature',
    credit: '@foodieme_5',
    image: '/images/instagram/foodieme_5.webp',
    title: 'Tabletop Bites & Brews',
    caption: 'Freshly brewed coffee and comfort food served hot at The Moras Cafe.',
    postUrl: 'https://www.instagram.com/p/DSHhXKkDakg/?igsh=ZXNkZnRqbjkxanFi',
  },
];

export default function Moments() {
  useSEO({
    title: 'Moments',
    description:
      'Explore cafe photography and guest-shared memories from The Moras Cafe on Solapur Rd, Vijayapura.',
  });

  const [activeMoment, setActiveMoment] = useState(null);
  const closeBtnRef = useRef(null);
  const lastTriggerRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && activeMoment) {
        setActiveMoment(null);
      }
    };

    if (activeMoment) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => {
        closeBtnRef.current?.focus();
      });
    } else {
      document.body.style.overflow = '';
      if (lastTriggerRef.current) {
        lastTriggerRef.current.focus();
        lastTriggerRef.current = null;
      }
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [activeMoment]);

  const handleOpenLightbox = (moment, triggerEl) => {
    lastTriggerRef.current = triggerEl || null;
    setActiveMoment(moment);
  };

  return (
    <div className="moments-page">
      {/* HEADER SECTION */}
      <section className="moments-hero">
        <div className="moments-hero-inner">
          <div className="moments-breadcrumbs-wrap">
            <Breadcrumbs
              items={[{ label: 'Home', path: '/' }, { label: 'Moments Gallery' }]}
              variant="dark"
            />
          </div>
          <span className="moments-hero-kicker">Guest Moments &amp; Café Life</span>
          <h1 className="moments-hero-title">
            Shared Table <em>Moments</em>
          </h1>
          <div className="moments-hero-rule" aria-hidden="true" />
          <p className="moments-hero-sub">
            A curated gallery of café photography and guest-shared reels from Solapur Rd. Tag{' '}
            <a
              href={CAFE_INFO.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="moments-hero-link"
            >
              {CAFE_INFO.instagramHandle}
            </a>{' '}
            on Instagram to share yours.
          </p>
        </div>
      </section>

      {/* EDITORIAL PHOTO GALLERY */}
      <section className="moments-board-section">
        <div className="moments-shell">
          <div className="moments-board-header">
            <span className="moments-board-pill">
              <MenuLineIcon name="camera" size={15} />
              <span>Curated Café &amp; Guest Gallery</span>
            </span>
            <p className="moments-board-note">
              Select any photograph to open a full view. Guest reels link to their original
              Instagram posts.
            </p>
          </div>

          <div className="moments-editorial-grid">
            {CURATED_MOMENTS.map((moment) => (
              <article
                key={moment.image}
                className={`moments-item ${moment.featured ? 'moments-item--lead' : ''}`}
              >
                <button
                  type="button"
                  className="moments-photo-trigger"
                  onClick={(e) => handleOpenLightbox(moment, e.currentTarget)}
                  aria-label={`View ${moment.title} by ${moment.credit} in closeup`}
                >
                  <img
                    src={moment.image}
                    alt={`${moment.title} — ${moment.caption}`}
                    loading="lazy"
                    decoding="async"
                    className="moments-photo-img"
                  />
                </button>

                <div className="moments-item-body">
                  <div className="moments-item-meta">
                    <span
                      className={`moments-source-tag ${
                        moment.sourceType === 'cafe'
                          ? 'moments-source-tag--cafe'
                          : 'moments-source-tag--guest'
                      }`}
                    >
                      {moment.sourceLabel}
                    </span>
                    <span className="moments-credit">{moment.credit}</span>
                  </div>

                  <h2 className="moments-item-title">{moment.title}</h2>
                  <p className="moments-item-caption">{moment.caption}</p>

                  <div className="moments-item-actions">
                    <button
                      type="button"
                      className="moments-expand-btn"
                      onClick={(e) => handleOpenLightbox(moment, e.currentTarget)}
                    >
                      <MenuLineIcon name="image" size={14} />
                      <span>View Photo</span>
                    </button>
                    <a
                      href={moment.postUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="moments-external-link"
                    >
                      <span>{moment.sourceType === 'cafe' ? 'Instagram' : 'Original Post'}</span>
                      <MenuLineIcon name="external" size={13} />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* OFFICIAL INSTAGRAM SHOWCASE */}
      <section className="moments-instagram-section">
        <div className="moments-shell">
          <div className="moments-instagram-card">
            <span className="moments-instagram-kicker">Follow Our Café</span>
            <h2 className="moments-instagram-title">See More on Instagram</h2>
            <p className="moments-instagram-copy">
              Visit{' '}
              <a
                href={CAFE_INFO.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="moments-inline-link"
              >
                {CAFE_INFO.instagramHandle}
              </a>{' '}
              for open-stage evening clips, seasonal drinks, and daily cafe stories.
            </p>

            <div className="moments-thumb-strip">
              {CURATED_MOMENTS.slice(0, 4).map((moment) => (
                <a
                  key={`strip-${moment.image}`}
                  href={moment.postUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="moments-thumb-link"
                  aria-label={`${moment.title} on Instagram`}
                >
                  <img
                    src={moment.image}
                    alt={`${moment.title} (${moment.credit})`}
                    loading="lazy"
                    decoding="async"
                    className="moments-thumb-img"
                  />
                </a>
              ))}
            </div>

            <a
              href={CAFE_INFO.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-editorial-primary moments-follow-btn"
            >
              <span>Follow {CAFE_INFO.instagramHandle} on Instagram</span>
              <MenuLineIcon name="external" size={15} />
            </a>
          </div>
        </div>
      </section>

      {/* LIGHTBOX FOR CLOSEUP IMAGES */}
      {activeMoment && (
        <div
          className="moments-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${activeMoment.title} closeup`}
          onClick={() => setActiveMoment(null)}
        >
          <div className="moments-lightbox-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="moments-lightbox-media">
              <img
                src={activeMoment.image}
                alt={`${activeMoment.title} — ${activeMoment.credit}`}
                className="moments-lightbox-img"
              />
              <button
                ref={closeBtnRef}
                type="button"
                aria-label="Close closeup view (Esc)"
                title="Close (Esc)"
                onClick={() => setActiveMoment(null)}
                className="moments-lightbox-close"
              >
                <MenuLineIcon name="close" size={18} />
              </button>
            </div>

            <div className="moments-lightbox-body">
              <div className="moments-lightbox-meta">
                <span className="moments-source-tag moments-source-tag--cafe">
                  {activeMoment.sourceLabel}
                </span>
                <span className="moments-credit">{activeMoment.credit}</span>
              </div>
              <h3 className="moments-lightbox-title">{activeMoment.title}</h3>
              <p className="moments-lightbox-caption">{activeMoment.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

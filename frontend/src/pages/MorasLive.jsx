import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import useSEO from '../hooks/useSEO';
import Breadcrumbs from '../components/Breadcrumbs';
import { MenuLineIcon } from '../components/MenuIcons';
import { CAFE_INFO } from '../config/cafeInfo';

/**
 * MORAS LIVE — Curated Photos & Videos Archive
 *
 * Add photos or videos under `frontend/public/images/moras-live/` (or hosted URLs)
 * and register each item below. Supported types:
 *  - 'photo': { id, type: 'photo', edition: 'Season 1', category, title, credit, caption, src, instagramUrl? }
 *  - 'video': { id, type: 'video', edition: 'Season 1', category, title, credit, caption, src, poster?, instagramUrl? }
 */
export const MORAS_LIVE_MEDIA = [
  {
    id: 's1-ka28-stage-photo',
    type: 'photo',
    edition: 'Season 1 · Dec 6, 2026',
    category: 'Stage Photo',
    title: 'KA 28 Live on Stage',
    credit: 'Season 1 · The Moras Cafe',
    caption: 'Live rap & vocal spotlight on the MORAS LIVE stage in Vijayapura.',
    src: '/images/moras-live/season1-ka28-stage-photo.jpg',
    instagramUrl: 'https://www.instagram.com/p/Dgom620EqMb/',
  },
  {
    id: 's1-ka28-stage-video',
    type: 'video',
    edition: 'Season 1 · Dec 6, 2026',
    category: 'Stage Video',
    title: 'KA 28 Performance Clip',
    credit: 'Season 1 · The Moras Cafe',
    caption: 'High-energy live performance clip from MORAS LIVE Season 1.',
    src: '/images/moras-live/season1-ka28-stage-video.mp4',
    instagramUrl: 'https://www.instagram.com/p/Dgom620EqMb/',
  },
  {
    id: 's1-anil-king-rap',
    type: 'video',
    edition: 'Season 1 · Dec 6, 2026',
    category: 'Rap & Hip-Hop',
    title: 'The Beginning of a Legacy',
    credit: '@anilllll_king_09',
    caption: 'Vijayapura hip-hop & rap showcase live on the MORAS LIVE open mic stage.',
    src: '/images/moras-live/season1-anil-king-rap.mp4',
  },
  {
    id: 's1-shayari-performance',
    type: 'video',
    edition: 'Season 1 · Dec 6, 2026',
    category: 'Poetry & Shayari',
    title: 'Tumhari Akhri Mulakat — Shayari',
    credit: 'Season 1 · The Moras Cafe',
    caption: 'Heartfelt shayari & spoken word under the evening courtyard lights.',
    src: '/images/moras-live/season1-shayari-performance.mp4',
  },
  {
    id: 's1-nan-nelakke-rap',
    type: 'video',
    edition: 'Season 1 · Dec 6, 2026',
    category: 'Rap & Spoken Word',
    title: 'Nan Nelakke Hitting Beru',
    credit: 'Season 1 · The Moras Cafe',
    caption: 'Original Kannada rap & stage energy from MORAS LIVE Season 1.',
    src: '/images/moras-live/season1-nan-nelakke-rap.mp4',
  },
  {
    id: 's1-jab-tak-hai-sanse',
    type: 'video',
    edition: 'Season 1 · Dec 6, 2026',
    category: 'Stage Video',
    title: 'Jab Tak Hai Sanse — Open Mic',
    credit: 'Season 1 · The Moras Cafe',
    caption: 'Unforgettable acoustic & vocal performance at The Moras Cafe open mic.',
    src: '/images/moras-live/season1-jab-tak-hai-sanse.mp4',
  },
  {
    id: 's1-live-performance-bijapur',
    type: 'video',
    edition: 'Season 1 · Dec 6, 2026',
    category: 'Stage Video',
    title: 'Live Performance in Vijayapura',
    credit: 'Season 1 · The Moras Cafe',
    caption: 'Crowd energy and live stage highlights from our very first MORAS LIVE night.',
    src: '/images/moras-live/season1-live-performance-bijapur.mp4',
  },
];

const FILTER_OPTIONS = [
  { key: 'all', label: 'All Media', icon: 'camera' },
  { key: 'photo', label: 'Photos', icon: 'image' },
  { key: 'video', label: 'Videos', icon: 'video' },
];

export default function MorasLive() {
  useSEO({
    title: 'MORAS LIVE — Photos, Videos & Upcoming Editions',
    description:
      'Explore photos and performance videos from MORAS LIVE at The Moras Cafe, Vijayapura, plus official announcements for upcoming open stage editions.',
    canonical: '/moras-live',
    image: 'https://themorascafe.in/moras-live-og.jpg',
    imageAlt: 'MORAS LIVE — Open Stage Archive and Upcoming Editions at The Moras Cafe',
  });

  const [mediaFilter, setMediaFilter] = useState('all');
  const [activeIndex, setActiveIndex] = useState(-1);
  const closeBtnRef = useRef(null);
  const lastTriggerRef = useRef(null);

  const mediaCounts = useMemo(() => {
    const photos = MORAS_LIVE_MEDIA.filter((item) => item.type === 'photo').length;
    const videos = MORAS_LIVE_MEDIA.filter((item) => item.type === 'video').length;
    return {
      all: MORAS_LIVE_MEDIA.length,
      photo: photos,
      video: videos,
    };
  }, []);

  const filteredMedia = useMemo(() => {
    if (mediaFilter === 'all') return MORAS_LIVE_MEDIA;
    return MORAS_LIVE_MEDIA.filter((item) => item.type === mediaFilter);
  }, [mediaFilter]);

  const activeItem = activeIndex >= 0 ? filteredMedia[activeIndex] || null : null;

  useEffect(() => {
    setActiveIndex(-1);
  }, [mediaFilter]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!activeItem) return;
      if (e.key === 'Escape') {
        setActiveIndex(-1);
      } else if (e.key === 'ArrowRight' && filteredMedia.length > 1) {
        setActiveIndex((prev) => (prev + 1) % filteredMedia.length);
      } else if (e.key === 'ArrowLeft' && filteredMedia.length > 1) {
        setActiveIndex((prev) => (prev - 1 + filteredMedia.length) % filteredMedia.length);
      }
    };

    if (activeItem) {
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
  }, [activeItem, filteredMedia.length]);

  const handleOpenMedia = (index, triggerEl) => {
    lastTriggerRef.current = triggerEl || null;
    setActiveIndex(index);
  };

  return (
    <div className="moras-live-hub-page">
      {/* EDITORIAL HERO */}
      <section className="moments-hero moras-live-hub-hero">
        <div className="moments-hero-inner">
          <div className="moments-breadcrumbs-wrap">
            <Breadcrumbs
              items={[{ label: 'Home', path: '/' }, { label: 'MORAS LIVE' }]}
              variant="dark"
            />
          </div>

          <span className="moments-hero-kicker">Season 1 Wrapped · Dec 6, 2026</span>
          <h1 className="moments-hero-title">
            MORAS <em>LIVE</em>
          </h1>
          <div className="moments-hero-rule" aria-hidden="true" />
          <p className="moments-hero-sub">
            Our open stage archive of poetry, acoustic music, rap, and comedy at {CAFE_INFO.brandName},{' '}
            {CAFE_INFO.shortAddress} — plus official announcements for upcoming editions.
          </p>

          <div className="moras-live-hero-actions">
            <a href="#archive" className="btn-editorial-primary">
              <MenuLineIcon name="camera" size={16} />
              <span>Photos &amp; Videos</span>
            </a>
            <a href="#next-edition" className="moras-live-hero-outline-btn">
              <MenuLineIcon name="calendar" size={16} />
              <span>Future Editions</span>
            </a>
          </div>
        </div>
      </section>

      {/* FUTURE EDITION ANNOUNCEMENT */}
      <section id="next-edition" className="moras-live-announcement-section">
        <div className="moments-shell">
          <div className="moras-live-announcement-card">
            <div className="moras-live-announcement-body">
              <div className="moras-live-announcement-kicker">
                <MenuLineIcon name="mic" size={15} />
                <span>Future Edition Announcement</span>
              </div>
              <h2 className="moras-live-announcement-title">
                MORAS LIVE — Next Edition Coming Soon
              </h2>
              <p className="moras-live-announcement-copy">
                Thank you for making Season 1 (Dec 6, 2026) an unforgettable night on Solapur Rd.
                We are already preparing the next edition of MORAS LIVE — new performer slots and
                freshly announced dates will open exclusively right here and on Instagram.
              </p>

              <div className="moras-live-edition-tags" aria-label="Featured stage categories">
                <span>Poetry &amp; Spoken Word</span>
                <span>Acoustic Music</span>
                <span>Rap &amp; Freestyle</span>
                <span>Stand-Up Comedy</span>
              </div>
            </div>

            <div className="moras-live-announcement-actions">
              <a
                href={CAFE_INFO.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="moras-live-announce-primary"
              >
                <span>Follow {CAFE_INFO.instagramHandle}</span>
                <MenuLineIcon name="external" size={15} />
              </a>
              <a
                href={CAFE_INFO.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="moras-live-announce-secondary"
              >
                <span>WhatsApp Updates ({CAFE_INFO.phoneDisplay})</span>
                <MenuLineIcon name="arrow-right" size={15} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* PHOTOS & VIDEOS ARCHIVE */}
      <section id="archive" className="moments-board-section moras-live-archive-section">
        <div className="moments-shell">
          <div className="moras-live-archive-header">
            <div>
              <span className="moments-board-pill">
                <MenuLineIcon name="camera" size={15} />
                <span>MORAS LIVE Archive · Photos &amp; Videos</span>
              </span>
              <h2 className="moras-live-archive-title">Stage Moments &amp; Performances</h2>
              <p className="moments-board-note">
                Relive sets, backstage energy, and courtyard highlights from Season 1 and beyond.
              </p>
            </div>

            <div className="moras-live-filter-bar" role="tablist" aria-label="Filter MORAS LIVE media">
              {FILTER_OPTIONS.map((option) => {
                const isActive = mediaFilter === option.key;
                const count = mediaCounts[option.key];
                return (
                  <button
                    key={option.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setMediaFilter(option.key)}
                    className={`moras-live-filter-pill ${isActive ? 'is-active' : ''}`}
                  >
                    <MenuLineIcon name={option.icon} size={14} />
                    <span>{option.label}</span>
                    {count > 0 && <span className="moras-live-filter-count">{count}</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredMedia.length > 0 ? (
            <div className="moments-editorial-grid">
              {filteredMedia.map((item, idx) => (
                <article
                  key={item.id || `${item.type}-${idx}`}
                  className={`moments-item ${item.featured ? 'moments-item--lead' : ''}`}
                >
                  <button
                    type="button"
                    className="moments-photo-trigger moras-live-media-trigger"
                    onClick={(e) => handleOpenMedia(idx, e.currentTarget)}
                    aria-label={
                      item.type === 'video'
                        ? `Play video ${item.title} by ${item.credit}`
                        : `View photo ${item.title} by ${item.credit}`
                    }
                  >
                    {item.type === 'video' ? (
                      <>
                        {item.poster ? (
                          <img
                            src={item.poster}
                            alt={`${item.title} — ${item.credit}`}
                            loading="lazy"
                            decoding="async"
                            className="moments-photo-img"
                          />
                        ) : (
                          <video
                            src={item.src}
                            muted
                            playsInline
                            preload="metadata"
                            className="moments-photo-img"
                          />
                        )}
                        <span className="moras-live-play-badge" aria-hidden="true">
                          <MenuLineIcon name="play" size={20} />
                        </span>
                      </>
                    ) : (
                      <img
                        src={item.src}
                        alt={`${item.title} — ${item.caption || item.credit}`}
                        loading="lazy"
                        decoding="async"
                        className="moments-photo-img"
                      />
                    )}
                  </button>

                  <div className="moments-item-body">
                    <div className="moments-item-meta">
                      <span
                        className={`moments-source-tag ${
                          item.type === 'video'
                            ? 'moments-source-tag--guest'
                            : 'moments-source-tag--cafe'
                        }`}
                      >
                        {item.category || (item.type === 'video' ? 'Stage Video' : 'Stage Photo')}
                      </span>
                      <span className="moments-credit">{item.credit || item.edition}</span>
                    </div>

                    <h3 className="moments-item-title">{item.title}</h3>
                    {item.caption && <p className="moments-item-caption">{item.caption}</p>}

                    <div className="moments-item-actions">
                      <button
                        type="button"
                        className="moments-expand-btn"
                        onClick={(e) => handleOpenMedia(idx, e.currentTarget)}
                      >
                        <MenuLineIcon name={item.type === 'video' ? 'video' : 'image'} size={14} />
                        <span>{item.type === 'video' ? 'Watch Video' : 'View Photo'}</span>
                      </button>
                      {item.instagramUrl && (
                        <a
                          href={item.instagramUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="moments-external-link"
                        >
                          <span>Instagram Reel</span>
                          <MenuLineIcon name="external" size={13} />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="moras-live-vault-card">
              <div className="moras-live-vault-poster">
                <img
                  src="/moras-live-og.jpg"
                  alt="MORAS LIVE Season 1 Official Poster — The Moras Cafe, Vijayapura"
                  loading="lazy"
                  decoding="async"
                />
                <span className="moras-live-vault-stamp">Season 1 · Dec 6, 2026</span>
              </div>

              <div className="moras-live-vault-content">
                <span className="moras-live-vault-kicker">Season 1 Gallery · Uploading Soon</span>
                <h3 className="moras-live-vault-title">
                  Photos &amp; Performance Videos Are Being Curated
                </h3>
                <p className="moras-live-vault-copy">
                  Last night&apos;s open mic footage from our Solapur Rd courtyard is currently being
                  sorted and edited. High-resolution stage photographs and full performance clips will
                  appear right here in this archive.
                </p>

                <div className="moras-live-vault-slots">
                  <div className="moras-live-vault-slot">
                    <MenuLineIcon name="camera" size={18} />
                    <div>
                      <strong>Stage Photos</strong>
                      <span>Performer spotlights &amp; courtyard frames</span>
                    </div>
                  </div>
                  <div className="moras-live-vault-slot">
                    <MenuLineIcon name="video" size={18} />
                    <div>
                      <strong>Performance Videos</strong>
                      <span>Live poetry, acoustic sets, rap &amp; comedy clips</span>
                    </div>
                  </div>
                </div>

                <div className="moras-live-vault-actions">
                  <a
                    href={CAFE_INFO.whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-editorial-primary"
                  >
                    <span>Share Your Clips via WhatsApp</span>
                    <MenuLineIcon name="external" size={15} />
                  </a>
                  <Link to="/moments" className="btn-editorial-secondary moras-live-secondary-btn">
                    <span>Explore Café Moments</span>
                    <MenuLineIcon name="arrow-right" size={15} />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* MEDIA LIGHTBOX (PHOTOS & VIDEOS) */}
      {activeItem && (
        <div
          className="moments-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${activeItem.title} media viewer`}
          onClick={() => setActiveIndex(-1)}
        >
          <div
            className="moments-lightbox-dialog moras-live-lightbox-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="moments-lightbox-media">
              {activeItem.type === 'video' ? (
                <video
                  src={activeItem.src}
                  poster={activeItem.poster}
                  controls
                  autoPlay
                  playsInline
                  className="moments-lightbox-img moras-live-lightbox-video"
                />
              ) : (
                <img
                  src={activeItem.src}
                  alt={`${activeItem.title} — ${activeItem.credit || 'MORAS LIVE'}`}
                  className="moments-lightbox-img"
                />
              )}

              <button
                ref={closeBtnRef}
                type="button"
                aria-label="Close media viewer (Esc)"
                title="Close (Esc)"
                onClick={() => setActiveIndex(-1)}
                className="moments-lightbox-close"
              >
                <MenuLineIcon name="close" size={18} />
              </button>
            </div>

            <div className="moments-lightbox-body">
              <div className="moments-lightbox-meta">
                <span className="moments-source-tag moments-source-tag--cafe">
                  {activeItem.category || activeItem.edition || 'MORAS LIVE'}
                </span>
                <span className="moments-credit">{activeItem.credit || CAFE_INFO.instagramHandle}</span>
              </div>
              <h3 className="moments-lightbox-title">{activeItem.title}</h3>
              {activeItem.caption && (
                <p className="moments-lightbox-caption">{activeItem.caption}</p>
              )}

              {filteredMedia.length > 1 && (
                <div className="moras-live-lightbox-nav">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((prev) => (prev - 1 + filteredMedia.length) % filteredMedia.length)
                    }
                  >
                    Previous
                  </button>
                  <span>
                    {activeIndex + 1} / {filteredMedia.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((prev) => (prev + 1) % filteredMedia.length)}
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

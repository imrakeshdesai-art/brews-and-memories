import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import useSEO from '../hooks/useSEO';
import Breadcrumbs from '../components/Breadcrumbs';
import { MenuLineIcon } from '../components/MenuIcons';
import { wallpapers, wallpaperEditions } from '../data/wallpapers';

export default function Wallpapers() {
  useSEO({
    title: 'Brand Wallpapers',
    description: 'Download official high-resolution smartphone brand wallpapers from The Moras Cafe. Featuring botanical coffee artwork, heritage tapestries, and signature emblems.',
  });

  const [selectedEdition, setSelectedEdition] = useState('All');
  const [activeModalWallpaper, setActiveModalWallpaper] = useState(null);

  const filteredWallpapers = useMemo(() => {
    if (selectedEdition === 'All') return wallpapers;
    return wallpapers.filter((w) => w.edition === selectedEdition);
  }, [selectedEdition]);

  const modalCloseBtnRef = useRef(null);

  // Close modal on Escape key press & manage modal keyboard focus
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && activeModalWallpaper) {
        setActiveModalWallpaper(null);
      }
    };

    if (activeModalWallpaper) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => {
        if (modalCloseBtnRef.current) {
          modalCloseBtnRef.current.focus();
        }
      });
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [activeModalWallpaper]);

  // Robust download handler
  const handleDownload = useCallback((e, wallpaper) => {
    if (e && e.stopPropagation) {
      e.stopPropagation();
    }
    const link = document.createElement('a');
    link.href = wallpaper.downloadUrl;
    link.download = wallpaper.downloadFilename;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, []);

  return (
    <div className="wallpapers-page">
      {/* Hero Header */}
      <section className="wallpapers-hero">
        <div className="wallpapers-hero-container">
          <div style={{ marginBottom: 16 }}>
            <Breadcrumbs items={[{ label: 'Home', path: '/' }, { label: 'Brand Wallpapers' }]} variant="dark" />
          </div>
          <span className="wallpapers-tag">Official Café Collection</span>
          <h1 className="wallpapers-title">Brand Wallpapers</h1>
          <p className="wallpapers-subtitle">
            Curated smartphone wallpapers capturing the botanical heritage, warm espresso tones,
            and timeless atmosphere of The Moras Cafe. Designed specifically for vertical mobile screens.
          </p>

          <div className="wallpapers-stats-bar">
            <div className="stat-pill">
              <span className="stat-num">{wallpapers.length}</span> Café Designs
            </div>
            <div className="stat-pill">
              <span className="stat-num">9:16</span> Portrait Fit
            </div>
            <div className="stat-pill">
              <span className="stat-num">Original PNG</span> Full-Resolution
            </div>
            <div className="stat-pill">
              <span className="stat-num">Free</span> Personal Use
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="wallpapers-content-section">
        <div className="wallpapers-content-container">
          {/* Edition Filter Tabs */}
          <div className="wallpapers-filter-nav" role="tablist" aria-label="Filter wallpapers by edition">
            {wallpaperEditions.map((edition) => {
              const count = edition === 'All' 
                ? wallpapers.length 
                : wallpapers.filter((w) => w.edition === edition).length;
              const isActive = selectedEdition === edition;

              return (
                <button
                  key={edition}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`wallpaper-filter-btn ${isActive ? 'active' : ''}`}
                  onClick={() => setSelectedEdition(edition)}
                >
                  <span>{edition}</span>
                  <span className="filter-count">{count}</span>
                </button>
              );
            })}
          </div>

          {/* Wallpapers Responsive Grid */}
          <div className="wallpapers-grid" role="region" aria-label="Wallpapers collection">
            {filteredWallpapers.map((wallpaper) => (
              <article key={wallpaper.id} className="wallpaper-card">
                <div 
                  className="wallpaper-media-wrapper"
                  style={{ backgroundColor: wallpaper.dominantColor || '#0B2827' }}
                  onClick={() => setActiveModalWallpaper(wallpaper)}
                  role="button"
                  tabIndex={0}
                  aria-label={`View ${wallpaper.title} full size`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveModalWallpaper(wallpaper);
                    }
                  }}
                >
                  <img
                    src={wallpaper.previewUrl}
                    alt={wallpaper.title}
                    loading="lazy"
                    className="wallpaper-preview-img"
                    width={wallpaper.width}
                    height={wallpaper.height}
                  />

                  {/* Badges on image */}
                  <div className="card-top-badges">
                    <span className="card-edition-badge">{wallpaper.edition}</span>
                    <span className="card-dim-badge">{wallpaper.width} × {wallpaper.height}</span>
                  </div>

                  {/* Hover Quick Action Overlay */}
                  <div className="card-hover-overlay">
                    <span className="overlay-view-hint">
                      <MenuLineIcon name="search" size={18} />
                      View Full Size
                    </span>
                  </div>
                </div>

                {/* Card Details & Actions */}
                <div className="wallpaper-card-info">
                  <h2 className="wallpaper-card-title">{wallpaper.title}</h2>
                  <p className="wallpaper-card-desc">{wallpaper.description}</p>
                  
                  <div className="wallpaper-card-meta">
                    <span className="meta-size-tag">PNG • {wallpaper.sizeFormatted}</span>
                  </div>

                  <div className="wallpaper-card-actions">
                    <button
                      type="button"
                      className="btn-wallpaper-view"
                      onClick={() => setActiveModalWallpaper(wallpaper)}
                      aria-label={`View ${wallpaper.title} full size`}
                    >
                      <MenuLineIcon name="image" size={16} />
                      <span>Preview</span>
                    </button>

                    <button
                      type="button"
                      className="btn-wallpaper-download"
                      onClick={(e) => handleDownload(e, wallpaper)}
                      aria-label={`Download ${wallpaper.title} wallpaper`}
                      title="Download Original PNG Wallpaper"
                    >
                      <MenuLineIcon name="download" size={16} />
                      <span>Download</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Full-Screen Lightbox Modal */}
      {activeModalWallpaper && (
        <div 
          className="wallpaper-modal-backdrop"
          onClick={() => setActiveModalWallpaper(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${activeModalWallpaper.title} full view`}
        >
          <div 
            className="wallpaper-modal-container"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Close Button */}
            <button
              ref={modalCloseBtnRef}
              type="button"
              className="wallpaper-modal-close"
              onClick={() => setActiveModalWallpaper(null)}
              aria-label="Close full size view (Esc)"
              title="Close (Esc)"
            >
              <MenuLineIcon name="close" size={20} />
            </button>

            {/* Modal Body */}
            <div className="wallpaper-modal-body">
              {/* Full Image Preview */}
              <div 
                className="wallpaper-modal-stage"
                style={{ backgroundColor: activeModalWallpaper.dominantColor || '#0B2827' }}
              >
                <img
                  src={activeModalWallpaper.fullUrl}
                  alt={activeModalWallpaper.title}
                  className="wallpaper-modal-img"
                  onError={(e) => {
                    if (e.target.src !== activeModalWallpaper.previewUrl) {
                      e.target.src = activeModalWallpaper.previewUrl;
                    }
                  }}
                />
              </div>

              {/* Modal Details Panel */}
              <div className="wallpaper-modal-sidebar">
                <div className="modal-header-section">
                  <span className="modal-edition-badge">{activeModalWallpaper.edition}</span>
                  <h3 className="modal-wallpaper-title">{activeModalWallpaper.title}</h3>
                  <p className="modal-wallpaper-desc">{activeModalWallpaper.description}</p>
                </div>

                <div className="modal-specs-list">
                  <div className="spec-row">
                    <span className="spec-label">Resolution</span>
                    <span className="spec-val">{activeModalWallpaper.width} × {activeModalWallpaper.height} px</span>
                  </div>
                  <div className="spec-row">
                    <span className="spec-label">Aspect Ratio</span>
                    <span className="spec-val">{activeModalWallpaper.aspectRatio} (Portrait)</span>
                  </div>
                  <div className="spec-row">
                    <span className="spec-label">Format &amp; Size</span>
                    <span className="spec-val">Original PNG ({activeModalWallpaper.sizeFormatted})</span>
                  </div>
                  <div className="spec-row">
                    <span className="spec-label">Best For</span>
                    <span className="spec-val">iPhone, Samsung &amp; Android Lockscreen</span>
                  </div>
                </div>

                <div className="modal-download-section">
                  <button
                    type="button"
                    className="modal-download-primary-btn"
                    onClick={(e) => handleDownload(e, activeModalWallpaper)}
                    aria-label={`Download original ${activeModalWallpaper.title} wallpaper`}
                  >
                    <MenuLineIcon name="download" size={18} />
                    <span>Download Wallpaper</span>
                  </button>
                  <span className="download-footnote">
                    Free for personal use • Saved as <code>{activeModalWallpaper.downloadFilename}</code>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

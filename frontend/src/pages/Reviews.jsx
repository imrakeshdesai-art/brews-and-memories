import { reviewsData } from '../data/reviewsData';
import useSEO from '../hooks/useSEO';
import Breadcrumbs from '../components/Breadcrumbs';
import { MenuLineIcon } from '../components/MenuIcons';
import { CAFE_INFO } from '../config/cafeInfo';

function Reviews() {
  useSEO({
    title: 'Reviews',
    description:
      'Read guest reflections for The Moras Cafe on Solapur Rd, Vijayapura, and share your own visit rating on Google.',
  });

  return (
    <div className="reviews-editorial-page">
      <div className="reviews-shell">
        <div className="reviews-breadcrumbs-wrap">
          <Breadcrumbs items={[{ label: 'Home', path: '/' }, { label: 'Guest Reflections' }]} />
        </div>

        <header className="section-header reviews-header">
          <span className="hero-editorial-kicker">Guest Reflections</span>
          <h1 className="hero-editorial-title reviews-main-title">
            What Our Patrons <em>Share</em>
          </h1>
          <p className="hero-editorial-tagline reviews-tagline">{CAFE_INFO.tagline}</p>
        </header>

        {/* SUMMARY PANEL */}
        <section className="reviews-summary-panel" aria-label="Cafe rating and hospitality summary">
          <div className="brand-watermark-light reviews-watermark" aria-hidden="true" />

          <div className="reviews-summary-inner">
            <span className="reviews-summary-kicker">Guest Feedback &amp; Kitchen Standards</span>
            <h2 className="reviews-summary-title">At a Glance</h2>

            <div className="reviews-stats-row">
              <div className="reviews-stat-tile">
                <div className="reviews-stat-value">4.4★</div>
                <div className="reviews-stat-label">Google Rating · 14 Reviews</div>
                <p className="reviews-stat-note">
                  See live ratings and all 14 Google reviews directly on our Google Business Profile.
                </p>
              </div>

              <div className="reviews-stat-tile">
                <div className="reviews-stat-value">100%</div>
                <div className="reviews-stat-label">Pure Vegetarian Kitchen</div>
                <p className="reviews-stat-note">
                  Prepared fresh after ordering with custom Jain preparation available on request.
                </p>
              </div>

              <div className="reviews-stat-tile">
                <div className="reviews-stat-value">Daily</div>
                <div className="reviews-stat-label">10:00 AM – 10:30 PM</div>
                <p className="reviews-stat-note">
                  Open 7 days a week at {CAFE_INFO.shortAddress}.
                </p>
              </div>
            </div>

            <div className="reviews-cta-wrap">
              <a
                href="/rate"
                target="_blank"
                rel="noreferrer"
                className="btn-editorial-primary reviews-google-cta"
              >
                <MenuLineIcon name="star" size={16} />
                <span>Rate Us on Google</span>
                <MenuLineIcon name="external" size={15} />
              </a>
            </div>
          </div>
        </section>

        {/* SELECTED GUEST TESTIMONIALS */}
        <section aria-label="Selected guest testimonials">
          <div className="reviews-list-head">
            <h2 className="reviews-list-title">Recorded Patron Quotes</h2>
            <p className="reviews-list-note">
              Saved from earlier guest feedback. For live, timestamped reviews, visit our Google
              profile above.
            </p>
          </div>

          <div className="reviews-grid-editorial">
            {reviewsData.map((review) => (
              <article key={review.name} className="review-card-editorial">
                <div className="review-card-top">
                  <div className="review-avatar" aria-hidden="true">
                    {review.initials}
                  </div>
                  <div className="review-author-meta">
                    <strong className="review-author-name">{review.name}</strong>
                    <span className="review-source-note">{review.source}</span>
                  </div>
                </div>

                <div className="review-stars" aria-label={`${review.rating} out of 5 stars`}>
                  {'★'.repeat(review.rating)}
                  {'☆'.repeat(5 - review.rating)}
                </div>

                <p className="review-text-editorial">&ldquo;{review.text}&rdquo;</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default Reviews;

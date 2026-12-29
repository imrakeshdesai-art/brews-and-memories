import { Link } from 'react-router-dom';
import { reviewsData } from '../data/reviewsData';
import useSEO from '../hooks/useSEO';
import Breadcrumbs from '../components/Breadcrumbs';
import { MenuLineIcon } from '../components/MenuIcons';
import { CAFE_INFO } from '../config/cafeInfo';

const REVIEW_TAGS = ['Ambience', 'Food', 'Friends Hangout', 'Service', 'Quality', 'Cafe Vibes', 'Hospitality', 'Dine-In'];

function Reviews() {
  useSEO({
    title: 'Reviews',
    description:
      'Read guest reviews for The Moras Cafe in Vijayapura, and share your own visit rating on Google.',
  });

  return (
    <div className="reviews-editorial-page">
      <div className="reviews-shell">
        <div className="reviews-breadcrumbs-wrap">
          <Breadcrumbs items={[{ label: 'Home', path: '/' }, { label: 'Guest Reviews' }]} />
        </div>

        <header className="section-header reviews-header">
          <h1 className="hero-editorial-title reviews-main-title">
            Guest Reviews
          </h1>
          <p className="reviews-proof-line">
            4.4 out of 5 across 14 Google Reviews · Pure-Veg Kitchen · Open Daily 10:00 AM – 10:30 PM{' '}
            <a
              href={CAFE_INFO.mapsPlaceUrl}
              target="_blank"
              rel="noreferrer"
              className="editorial-text-link"
              style={{ marginLeft: 8 }}
            >
              Read all reviews on Google Maps ↗
            </a>
          </p>
          <div className="reviews-cta-wrap" style={{ marginTop: 18 }}>
            <a
              href="/rate"
              target="_blank"
              rel="noreferrer"
              className="btn-editorial-primary reviews-google-cta"
            >
              <span>Rate Us on Google</span>
              <MenuLineIcon name="external" size={15} />
            </a>
          </div>
        </header>

        <section aria-label="Guest quotes" className="reviews-editorial-list-section">
          <div className="regulars-quotes-col">
            {reviewsData.map((review, idx) => (
              <blockquote key={review.name} className="regular-quote-item">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                  <div className="review-stars" aria-label={`${review.rating} out of 5 stars`}>
                    {'★'.repeat(review.rating)}
                    {'☆'.repeat(5 - review.rating)}
                  </div>
                  <span className="review-context-tag">{REVIEW_TAGS[idx % REVIEW_TAGS.length]}</span>
                </div>
                <p className="regular-quote-text">&ldquo;{review.text}&rdquo;</p>
                <footer className="regular-quote-meta">
                  <span className="regular-quote-author">{review.name}</span>
                  <span className="regular-quote-date">{review.source || 'Google Review'}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </section>

        <section className="reviews-bottom-cta" aria-label="Visit The Moras Cafe">
          <h2 className="editorial-heading" style={{ marginBottom: 8 }}>Ready to visit?</h2>
          <p className="section-sublead" style={{ marginBottom: 18 }}>
            Open daily from 10:00 AM – 10:30 PM on Solapur Rd, Vijayapura.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Link to="/menu" className="btn-editorial-primary">
              Explore Our Menu →
            </Link>
            <a
              href={CAFE_INFO.mapsDirectionsUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-editorial-outline"
            >
              Get Directions ↗
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Reviews;

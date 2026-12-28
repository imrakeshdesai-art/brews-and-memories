import { reviewsData } from '../data/reviewsData';
import useSEO from '../hooks/useSEO';
import Breadcrumbs from '../components/Breadcrumbs';
import { MenuLineIcon } from '../components/MenuIcons';
import { CAFE_INFO } from '../config/cafeInfo';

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
            4.4 out of 5 across 14 Google Reviews · Pure-Veg Kitchen · Open Daily 10:00 AM – 10:30 PM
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
            {reviewsData.map((review) => (
              <blockquote key={review.name} className="regular-quote-item">
                <div className="review-stars" aria-label={`${review.rating} out of 5 stars`}>
                  {'★'.repeat(review.rating)}
                  {'☆'.repeat(5 - review.rating)}
                </div>
                <p className="regular-quote-text">&ldquo;{review.text}&rdquo;</p>
                <footer className="regular-quote-meta">
                  <span className="regular-quote-author">{review.name}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default Reviews;

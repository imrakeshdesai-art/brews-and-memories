import useSEO from '../hooks/useSEO';
import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import { CAFE_INFO } from '../config/cafeInfo';

const PILLARS = [
  {
    title: 'Freshly Brewed Coffee Craft',
    receive: 'Robusta espresso shots, textured-milk lattes, cold brews, and stone-ground Japanese matcha pulled fresh to order at the coffee bar.',
    timing: 'Made fresh to order',
    featured: false,
  },
  {
    title: '100% Pure Vegetarian Kitchen',
    receive: 'Freshly baked pizzas, toasted sandwiches, burgers, Maggi, crispy momos, and house coolers, prepared fresh after each order with Jain options on request.',
    timing: 'Jain options on request',
    featured: true,
  },
  {
    title: 'Open-Air Garden Seating',
    receive: 'Shaded daytime tables and warm evening pendant lights framed by greenery in Vijayapura, served straight to your table.',
    timing: 'Open Daily, 10:00 AM – 10:30 PM',
    featured: false,
  },
  {
    title: 'Books, Chess & Evenings Together',
    receive: 'Complimentary wooden chessboards, tabletop games, curated books, and MORAS LIVE open-stage evenings for friends and families.',
    timing: 'No table time limit',
    featured: false,
  },
];

const SPACES = [
  {
    title: 'The Garden Canopy',
    fact: 'Shaded trees, white picket fence, evening pendant bulbs',
  },
  {
    title: 'Twilight Ambience',
    fact: 'Open Daily, 10:00 AM – 10:30 PM',
  },
  {
    title: 'The Coffee Mural Corner',
    fact: 'Solapur Rd, Vijayapura',
  },
  {
    title: 'Mindful Leisure & Chess',
    fact: 'Complimentary wooden chessboards & books',
  },
];

function About() {
  useSEO({
    title: 'About Us - The Story',
    description:
      "The Moras Cafe in Vijayapura: freshly brewed robusta coffee, 100% pure vegetarian food, and open-air garden seating.",
  });

  return (
    <div className="about-editorial-page">
      {/* SCREEN 1: ABOUT STORY & COURTYARD */}
      <section className="about-hero-section" aria-label="About The Moras Cafe">
        <div className="about-grid-12">
          <div className="about-breadcrumbs-wrap">
            <Breadcrumbs items={[{ label: 'Home', path: '/' }, { label: 'About Us' }]} />
          </div>

          <div className="about-first-copy">
            <h1 className="about-main-title">About The Moras Cafe</h1>
            <p className="about-lead-para">
              An open-air neighborhood cafe in Vijayapura built around a simple idea:
              good robusta coffee and 100% pure vegetarian food taste better when you have space to
              slow down.
            </p>
            <p className="about-body-para">
              Located at {CAFE_INFO.streetSummary}, we pair freshly pulled espresso shots,
              textured-milk lattes, and whisked matcha with freshly baked pizzas, grilled
              sandwiches, burgers, Maggi, and chilled mojitos made fresh to order.
            </p>
            <p className="about-facts-line">
              <span>Open Daily, 10:00 AM – 10:30 PM</span>
              <Link to="/reserve" className="about-inline-link">
                Host Birthday (₹199)
              </Link>
            </p>

            <div className="about-cta-row">
              <Link to="/menu" className="about-primary-btn">
                Explore Our Menu →
              </Link>
            </div>
          </div>

          <aside className="about-counter-card" aria-label="Open-air garden seating at The Moras Cafe">
            <img
              src="/images/instagram/garden_night_seating.webp"
              alt="The Moras Cafe open-air garden courtyard seating under warm evening pendant lights"
              className="about-counter-photo"
              loading="eager"
              decoding="async"
            />
            <div className="about-counter-card-meta">
              <span className="about-counter-card-name">Open-Air Garden Courtyard</span>
              <span className="about-counter-card-price">Vijayapura</span>
            </div>
          </aside>
        </div>
      </section>

      {/* SCREEN 2: THE GUEST EXPERIENCE (ONE CONTINUOUS SEQUENCE ON --FIELD) */}
      <section className="about-pillars-section" aria-labelledby="guest-experience-heading">
        <div className="about-shell-12">
          <div className="about-seq-head">
            <h2 id="guest-experience-heading" className="about-section-title about-section-title--on-field">
              The Guest Experience
            </h2>
          </div>

          <ol className="about-experience-sequence">
            {PILLARS.map((pillar) => (
              <li
                key={pillar.title}
                className={`about-sequence-step${pillar.featured ? ' is-featured' : ''}`}
              >
                <div className="about-sequence-header">
                  <h3 className="about-sequence-title">{pillar.title}</h3>
                  <span className="about-sequence-timing">{pillar.timing}</span>
                </div>
                <p className="about-sequence-desc">{pillar.receive}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* SCREEN 3: CORNERS MADE TO UNWIND (TITLE LEFT, CONCRETE FACT RIGHT, HAIRLINE BETWEEN) */}
      <section className="about-spaces-section" aria-labelledby="corners-heading">
        <div className="about-shell-12">
          <div className="about-corners-head">
            <h2 id="corners-heading" className="about-section-title">
              Corners Made to Unwind
            </h2>
            <p className="about-corners-lead">
              Open-air greenery, warm evening lighting, and quiet tables across our Vijayapura
              courtyard.
            </p>
          </div>

          <ul className="about-corners-rows">
            {SPACES.map((space) => (
              <li key={space.title} className="about-corner-row">
                <span className="about-corner-title">{space.title}</span>
                <span className="about-corner-fact">{space.fact}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* SCREEN 4: ORIGIN STORY ("WHY MORAS") */}
      <section className="about-origin-section" aria-labelledby="origin-story-heading">
        <div className="about-shell-12 about-origin-grid">
          <div className="about-origin-copy">
            <h2 id="origin-story-heading" className="about-section-title">
              Why Moras
            </h2>
            <p className="about-body-para">
              We started The Moras Cafe in Vijayapura with one clear goal: create an unhurried open-air courtyard where friends, families, and solo readers can enjoy real brewed coffee and fresh pure-vegetarian comfort food without feeling rushed off their table.
            </p>
            <p className="about-body-para">
              Every pizza, pasta, milk bun, and cold coffee is prepared fresh after your order — with custom Jain options on request and no table time limits.
            </p>
          </div>
          <div className="about-origin-media">
            <img
              src="/images/home/hero-slides/slide-9-bar-exterior.jpg"
              alt="The Moras Cafe espresso bar counter and sunlit outdoor tables in Vijayapura"
              className="about-origin-img"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

export default About;

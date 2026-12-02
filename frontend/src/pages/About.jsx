import useSEO from '../hooks/useSEO';
import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import { CAFE_INFO } from '../config/cafeInfo';

const PILLARS = [
  {
    num: '01',
    title: 'Freshly Brewed Coffee Craft',
    desc: 'Robusta espresso shots, textured-milk lattes, cold brews, and stone-ground Japanese matcha prepared fresh to order at our coffee bar.',
  },
  {
    num: '02',
    title: '100% Pure Vegetarian Kitchen',
    desc: 'Stone-baked pizzas, toasted sandwiches, burgers, Maggi, crispy momos, and house coolers — prepared fresh after each order with Jain options on request.',
  },
  {
    num: '03',
    title: 'Open-Air Garden Seating',
    desc: 'Shaded daytime tables and warm evening pendant lights framed by greenery on Solapur Rd, designed for unhurried conversations.',
  },
  {
    num: '04',
    title: 'Books, Chess & Evenings Together',
    desc: 'Complimentary wooden chessboards, tabletop games, curated books, and MORAS LIVE open-stage evenings for friends and families.',
  },
];

const SPACES = [
  {
    image: '/images/instagram/garden_night_seating.webp',
    alt: 'Outdoor garden terrace dining with warm pendant lights at The Moras Cafe',
    title: 'The Garden Canopy',
    desc: 'Open-air tables shaded by trees, framed by white picket fences, and softly lit with warm pendant bulbs after dusk.',
  },
  {
    image: '/images/instagram/mahantesh_loni.webp',
    alt: 'Evening ambience with glowing dreamcatcher at The Moras Cafe',
    title: 'Twilight Ambience',
    desc: 'Handcrafted dreamcatchers and warm evening lighting across the outdoor lawn as the sun sets over Vijayapura.',
  },
  {
    image: '/images/instagram/manju_duddagi.webp',
    alt: 'Coffee mural wall and outdoor seating at The Moras Cafe',
    title: 'The Coffee Mural Corner',
    desc: 'Custom wall art celebrating coffee culture, music, and unhurried afternoons with friends.',
  },
  {
    image: '/images/instagram/cafe_chess_board.webp',
    alt: 'Wooden chess board at The Moras Cafe',
    title: 'Mindful Leisure & Chess',
    desc: 'Handcrafted wooden chessboards, tabletop games, and curated books made to slow down time over hot coffee.',
  },
];

function About() {
  useSEO({
    title: 'About Us — The Story',
    description:
      "The Moras Cafe on Solapur Rd, Vijayapura — freshly brewed robusta coffee, 100% pure vegetarian food, and open-air garden seating.",
  });

  return (
    <div className="about-editorial-page">
      {/* CHAPTER 1: STORY PROLOGUE */}
      <section className="about-hero-section">
        <div className="about-shell">
          <div className="about-breadcrumbs-wrap">
            <Breadcrumbs items={[{ label: 'Home', path: '/' }, { label: 'About Us' }]} />
          </div>

          <header className="section-header about-header">
            <span className="hero-editorial-kicker">Our Story &amp; Space</span>
            <h1 className="hero-editorial-title about-main-title">
              Where Every Pour Tells a <em>Story</em>
            </h1>
            <p className="hero-editorial-tagline about-tagline">{CAFE_INFO.tagline}</p>
          </header>

          <div className="about-story-grid">
            <div className="about-story-copy">
              <p className="about-lead-para">
                The Moras Cafe is an open-air neighborhood cafe in Vijayapura built around a simple
                idea: good coffee and fresh vegetarian food taste better when you have space to slow
                down.
              </p>
              <p className="about-body-para">
                Located at {CAFE_INFO.streetSummary}, our coffee bar pairs freshly pulled robusta
                espresso shots, textured-milk lattes, and whisked matcha with a 100% pure
                vegetarian kitchen — stone-baked pizzas, grilled sandwiches, burgers, Maggi, and
                chilled mojitos made fresh to order.
              </p>
              <p className="about-body-para">
                Whether you stop by for a quiet hour with a book, a game of chess over cold coffee,
                an evening open-stage set at MORAS LIVE, or an intimate ₹199 birthday celebration
                under the garden lights, every table is set for unhurried time together.
              </p>
              <div className="about-cta-row">
                <Link to="/menu" className="btn-editorial-primary about-cta-btn">
                  Explore Our Menu
                </Link>
                <Link to="/reserve" className="btn-editorial-secondary about-cta-btn">
                  Host Birthday (₹199)
                </Link>
              </div>
            </div>

            <div className="about-media-col">
              <div className="about-media-card">
                <img
                  src="/images/instagram/garden_night_seating.webp"
                  alt="The Moras Cafe open-air garden dining table under warm evening pendant lights"
                  className="about-media-img"
                />
                <div className="about-media-badge">
                  <span className="about-media-dot" aria-hidden="true" />
                  <span>Garden Terrace · {CAFE_INFO.city}</span>
                </div>
              </div>

              <div className="about-seal-badge" aria-hidden="true">
                <img
                  src="/images/brand/secondary-badge-light.png"
                  alt=""
                  className="about-seal-img"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 2: EDITORIAL PILLARS */}
      <section className="about-pillars-section">
        <div className="brand-watermark-light about-pillars-watermark" aria-hidden="true" />

        <div className="about-shell about-pillars-inner">
          <div className="about-section-head">
            <span className="about-kicker">What Shapes Every Visit</span>
            <h2 className="about-section-title">The Guest Experience</h2>
          </div>

          <div className="about-pillars-editorial">
            {PILLARS.map((pillar) => (
              <article key={pillar.num} className="about-pillar-row">
                <span className="about-pillar-num" aria-hidden="true">
                  {pillar.num}
                </span>
                <div className="about-pillar-content">
                  <h3 className="about-pillar-title">{pillar.title}</h3>
                  <p className="about-pillar-desc">{pillar.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CHAPTER 3: OUR SPACES & ATMOSPHERE */}
      <section className="about-spaces-section">
        <div className="about-shell">
          <div className="about-section-head">
            <span className="about-kicker">The Space</span>
            <h2 className="about-section-title">
              Corners Made to <em>Unwind</em>
            </h2>
            <p className="about-section-sub">
              Open-air greenery, warm evening lighting, and quiet tables across our Solapur Rd
              courtyard.
            </p>
          </div>

          <div className="about-spaces-grid">
            {SPACES.map((space) => (
              <article key={space.title} className="about-space-card">
                <div className="about-space-media">
                  <img
                    src={space.image}
                    alt={space.alt}
                    loading="lazy"
                    decoding="async"
                    className="about-space-img"
                  />
                </div>
                <div className="about-space-body">
                  <h3 className="about-space-title">{space.title}</h3>
                  <p className="about-space-desc">{space.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default About;

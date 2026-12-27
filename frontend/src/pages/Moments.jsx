import { useEffect, useRef, useState } from 'react';
import useSEO from '../hooks/useSEO';
import Breadcrumbs from '../components/Breadcrumbs';
import { MenuLineIcon } from '../components/MenuIcons';
import { CAFE_INFO } from '../config/cafeInfo';

const CURATED_MOMENTS = [
  {
    sourceType: 'cafe',
    sourceLabel: 'Café Post',
    credit: '@themorascafe',
    image: '/images/moments/moment-01-milk-bun.jpg',
    title: 'Moras Royal Milk Bun',
    caption:
      'Some days just call for a little sweetness! Our Moras Royal Milk Bun is soft, warm, soaked in golden sweet milk, and topped with crunchy almond flakes — just ₹69.',
    postUrl: 'https://www.instagram.com/p/DhdLdn4H1Oo/',
    featured: true,
  },
  {
    sourceType: 'cafe',
    sourceLabel: 'Café Post',
    credit: '@themorascafe',
    image: '/images/moments/moment-05-special-pasta.jpg',
    title: 'Moras Special Pasta',
    caption:
      'Rich, creamy, loaded with melted cheese, and topped with crispy garlic toast — our Moras Special Pasta is pure comfort on a plate. Just ₹249.',
    postUrl: 'https://www.instagram.com/p/DhXVUpyH5tx/',
  },
  {
    sourceType: 'cafe',
    sourceLabel: 'Café Post',
    credit: '@themorascafe',
    image: '/images/moments/moment-13-hot-coffee.jpg',
    title: 'Moras Special Hot Coffee',
    caption:
      'Warmth & Comfort, Crafted Rich. A blend of premium coffee and decadent chocolate, topped with cocoa shavings.',
    postUrl: 'https://www.instagram.com/p/DgSipMpH4kw/',
  },
  {
    sourceType: 'cafe',
    sourceLabel: 'Café & Collab',
    credit: '@themorascafe & @mahantesh_loni',
    image: '/images/moments/moment-07-harvest-oats.jpg',
    title: 'Moras Harvest Oats with Cranberry Espresso',
    caption:
      'A little crunch, a fruity twist, and the perfect coffee kick. Meet your new favourite morning pairing at The Moras Café.',
    postUrl: 'https://www.instagram.com/p/DhF8SoHgpu7/',
  },
  {
    sourceType: 'cafe',
    sourceLabel: 'MORAS LIVE',
    credit: '@themorascafe & @mahantesh_loni',
    image: '/images/moments/moment-08-event-recap.jpg',
    title: 'MORAS LIVE Event Recap',
    caption:
      'Some evenings become memories. Vijayapura made MORAS LIVE something truly special — from incredible performances to laughter and applause.',
    postUrl: 'https://www.instagram.com/p/Dg4-oe6A24m/',
  },
  {
    sourceType: 'guest',
    sourceLabel: 'Guest Feature',
    credit: '@__mridiot',
    image: '/images/moments/moment-04-mridiot-lights.jpg',
    title: 'Good Vibes & Great Coffee',
    caption: 'Good vibes. Great coffee. Your place! Vijayapurians, wanna escape from reality for a while? Here it is.',
    postUrl: 'https://www.instagram.com/p/DhX9Jhiyf8p/',
  },
  {
    sourceType: 'guest',
    sourceLabel: 'Guest Feature',
    credit: '@vibewith_soujanya & @themorascafe',
    image: '/images/moments/moment-12-vibewith-soujanya.jpg',
    title: 'Evening Courtyard Squad',
    caption: 'The best cafe vibes with a beautiful view and super tasty food at The Moras Cafe, Vijayapura.',
    postUrl: 'https://www.instagram.com/p/DgXcN3Py38u/',
  },
  {
    sourceType: 'guest',
    sourceLabel: 'Guest Feature',
    credit: '@rajeshh_kunte06',
    image: '/images/moments/moment-14-rajesh-kunte.jpg',
    title: '100% Pure Vegetarian Café Tour',
    caption:
      'Introducing The Moras Cafe — sandwiches, crispy onion rings, potato wedges, mocktails, fresh juices, and coffee on Solapur Road, Vijayapura.',
    postUrl: 'https://www.instagram.com/p/DgP__hDvdx1/',
  },
  {
    sourceType: 'guest',
    sourceLabel: 'Guest Feature',
    credit: '@littleplace_diary & @themorascafe',
    image: '/images/moments/moment-11-littleplace-diary.jpg',
    title: 'Sunlit Garden Courtyard',
    caption: 'The Moras Cafe outdoor garden walkway, dreamcatcher lights, and courtyard tables in Vijayapura.',
    postUrl: 'https://www.instagram.com/p/DgZhlILNeqo/',
  },
  {
    sourceType: 'cafe',
    sourceLabel: 'Café Reel',
    credit: '@themorascafe & @mahantesh_loni',
    image: '/images/moments/moment-03-cafe-vibes.jpg',
    title: 'Just THE MORAS CAFE Vibes',
    caption: 'Just THE MORAS CAFE vibes — warm pendant lights, greenery, and friends gathered around.',
    postUrl: 'https://www.instagram.com/p/DhaWBErApHz/',
  },
  {
    sourceType: 'cafe',
    sourceLabel: 'Café Reel',
    credit: '@themorascafe & @mahantesh_loni',
    image: '/images/moments/moment-06-whole-vibe.jpg',
    title: 'A Whole Vibe',
    caption: 'Afternoon sunlight filtering through the courtyard trees onto the wooden espresso bar.',
    postUrl: 'https://www.instagram.com/p/DhIId0xAVB7/',
  },
  {
    sourceType: 'guest',
    sourceLabel: 'MORAS LIVE',
    credit: '@salar_ka28 & @themorascafe',
    image: '/images/moments/moment-02-salar-live.jpg',
    title: 'Live Open-Mic Performance',
    caption: 'Koi khubsurat dikhta hi nahin — live performance on the MORAS LIVE stage.',
    postUrl: 'https://www.instagram.com/p/DhabP3MTA9G/',
  },
  {
    sourceType: 'guest',
    sourceLabel: 'MORAS LIVE',
    credit: '@salar_ka28 & @themorascafe',
    image: '/images/moments/moment-09-salar-shayari.jpg',
    title: 'Shayari Night at MORAS LIVE',
    caption: 'Tomari akhri mulakat yaad hy mujhe — spoken word & shayari at our Dec 6 open mic.',
    postUrl: 'https://www.instagram.com/p/DgxwCcETSPV/',
  },
  {
    sourceType: 'cafe',
    sourceLabel: 'MORAS LIVE',
    credit: '@themorascafe',
    image: '/images/moments/moment-10-open-mic.jpg',
    title: 'Open Mic Night Announcement',
    caption:
      'Introducing MORAS LIVE — an evening celebrating music, creativity, talent, and unforgettable moments on 6 December.',
    postUrl: 'https://www.instagram.com/p/Dgc1lrFADDF/',
  },
  {
    sourceType: 'cafe',
    sourceLabel: 'MORAS LIVE',
    credit: '@themorascafe & @mahantesh_loni',
    image: '/images/moments/moment-15-moras-live-stage.jpg',
    title: 'Vijayapura, Your Stage Is Waiting',
    caption:
      'Presenting MORAS LIVE by The Moras Cafe — an open mic platform for singers, rappers, poets, comedians, and musicians.',
    postUrl: 'https://www.instagram.com/p/DgKns2mgWcY/',
  },
  {
    sourceType: 'guest',
    sourceLabel: 'Guest Celebration',
    credit: '@praddy_0316',
    image: '/images/moments/moment-16-praddy-birthday.jpg',
    title: 'Birthday Celebration at The Moras Cafe',
    caption: 'Heartfelt thanks to everyone for making my birthday celebration memorable at The Moras Cafe, Vijayapura.',
    postUrl: 'https://www.instagram.com/p/DgHL6olk6Rr/',
  },
  {
    sourceType: 'cafe',
    sourceLabel: 'Café Post',
    credit: '@themorascafe',
    image: '/images/moments/moment-17-harvest-oats-poster.jpg',
    title: 'Moras Harvest Oats & Cranberry Espresso',
    caption:
      'A little harvest, a lot of happiness. Wholesome harvest oats topped with fruity, nutty goodness paired with Cranberry Espresso.',
    postUrl: 'https://www.instagram.com/p/DgCxhIOn60V/',
  },
  {
    sourceType: 'guest',
    sourceLabel: 'Guest Feature',
    credit: '@_.sana_vlogs',
    image: '/images/moments/moment-18-sana-vlogs-courtyard.jpg',
    title: 'Evening Garden Hangout',
    caption: 'Must visit @themorascafe near Udayshree Sports Academy, B.M. Patil Circle, Vijayapura.',
    postUrl: 'https://www.instagram.com/p/DgB_qCLsC11/',
  },
  {
    sourceType: 'cafe',
    sourceLabel: 'MORAS LIVE',
    credit: '@themorascafe & @mahantesh_loni',
    image: '/images/moments/moment-19-mahantesh-open-mic.jpg',
    title: 'Introducing MORAS LIVE — Open Mic',
    caption:
      'Bringing Vijayapura a space for creativity, expression, and talent — rappers, singers, beatboxers, poets, and comedians.',
    postUrl: 'https://www.instagram.com/themorascafe/',
  },
  {
    sourceType: 'cafe',
    sourceLabel: 'Café Post',
    credit: '@themorascafe',
    image: '/images/moments/moment-20-good-food-great-sips.jpg',
    title: 'Good Food. Great Sips.',
    caption:
      'Delicious pizza, refreshing Strawberry Mojito, and vibrant Blue Curaçao Mojito — made for good moments at The Moras Cafe.',
    postUrl: 'https://www.instagram.com/p/Dfr18fJH1SI/',
  },
  {
    sourceType: 'cafe',
    sourceLabel: 'Café Reel',
    credit: '@themorascafe & @mahantesh_loni',
    image: '/images/moments/moment-21-team-strawberry-blue.jpg',
    title: 'Team Strawberry or Team Blue?',
    caption: 'Two colours, two moods, one refreshing decision — Strawberry Mojito vs. Blue Curaçao Mojito.',
    postUrl: 'https://www.instagram.com/p/DfXJfQqgFUV/',
  },
  {
    sourceType: 'guest',
    sourceLabel: 'Guest Feature',
    credit: '@_.sana_vlogs',
    image: '/images/moments/moment-22-sana-vlogs-night.jpg',
    title: 'Exploring Cafés in Bijapur — Part 10',
    caption:
      'Garden-style outdoor seating, fairy lights, aesthetic photo corners, and refreshing iced drinks & hot brews.',
    postUrl: 'https://www.instagram.com/p/DfKTCRVMuMb/',
  },
  {
    sourceType: 'cafe',
    sourceLabel: 'Café Post',
    credit: '@themorascafe',
    image: '/images/moments/moment-23-mocha-frappe-poster.jpg',
    title: 'Mocha Frappe — Just ₹149',
    caption:
      'Indulgence, Crafted Cold. Smooth coffee, rich chocolate, whipped cream, chocolate drizzle, and colourful sprinkles.',
    postUrl: 'https://www.instagram.com/p/DfJ7OoOH71u/',
  },
  {
    sourceType: 'cafe',
    sourceLabel: 'Café Post',
    credit: '@themorascafe',
    image: '/images/moments/moment-24-monin-syrups.jpg',
    title: 'Pouring Flavors, Crafting Memories',
    caption:
      'Whether you need a morning spark or an evening wind-down, we have the perfect blend waiting at The Moras Cafe.',
    postUrl: 'https://www.instagram.com/p/DfE3YPIAamK/',
  },
  {
    sourceType: 'cafe',
    sourceLabel: 'Café Reel',
    credit: '@themorascafe & @mahantesh_loni',
    image: '/images/moments/moment-25-espresso-right-place.jpg',
    title: "You're in the Right Place",
    caption: 'Fresh espresso extraction straight from the portafilter into a warm ceramic cup.',
    postUrl: 'https://www.instagram.com/p/De9Y-abMmMB/',
  },
  {
    sourceType: 'cafe',
    sourceLabel: 'Café Post',
    credit: '@themorascafe',
    image: '/images/moments/moment-26-latte-art.jpg',
    title: 'Latte Art & Cappuccino',
    caption: 'Some days call for coffee, some moments become memories. A perfectly poured cappuccino worth slowing down for.',
    postUrl: 'https://www.instagram.com/p/De6zlTOgpDD/',
  },
  {
    sourceType: 'cafe',
    sourceLabel: 'Café Reel',
    credit: '@themorascafe',
    image: '/images/moments/moment-27-sunrise-sunset-coffee.jpg',
    title: 'One Sunrise Coffee, One Sunset Coffee',
    caption: 'Because the best conversations and sweetest connections often begin with a drink in hand.',
    postUrl: 'https://www.instagram.com/p/De1p19SAOmC/',
  },
  {
    sourceType: 'cafe',
    sourceLabel: 'Café Reel',
    credit: '@themorascafe & @mahantesh_loni',
    image: '/images/moments/moment-28-perfect-coffee-pour.jpg',
    title: 'Double-Spout Espresso Pour',
    caption: 'A perfect pour, your favourite cup, and a little moment just for yourself at The Moras Cafe.',
    postUrl: 'https://www.instagram.com/p/DerSb9QA_iS/',
  },
  {
    sourceType: 'cafe',
    sourceLabel: 'Café Reel',
    credit: '@themorascafe & @mahantesh_loni',
    image: '/images/moments/moment-29-roasted-beans.jpg',
    title: 'Freshly Ground Beans',
    caption: 'Just a beautiful process — freshly roasted coffee beans weighed into the portafilter.',
    postUrl: 'https://www.instagram.com/p/Deq-Qj5gMwm/',
  },
  {
    sourceType: 'cafe',
    sourceLabel: 'Café Reel',
    credit: '@themorascafe',
    image: '/images/moments/moment-30-cranberry-iced-espresso.jpg',
    title: 'Cranberry Iced Espresso',
    caption: 'Cranberry meets espresso. A bold twist on your everyday coffee, crafted to surprise with every sip.',
    postUrl: 'https://www.instagram.com/p/DemLzP0ANxO/',
  },
  {
    sourceType: 'cafe',
    sourceLabel: 'Café Post',
    credit: '@themorascafe',
    image: '/images/moments/moment-31-rebrand-moras.jpg',
    title: 'A New Name. A Fresh Menu. The Same Familiar Place.',
    caption:
      'Brews & Memories Cafe is becoming The Moras Cafe — introducing a refreshed menu and new identity while keeping the same location and hospitality.',
    postUrl: 'https://www.instagram.com/p/Deefk6mAH3K/',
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

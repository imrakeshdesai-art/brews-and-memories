import { useEffect, useRef, useState } from 'react';



import { Link } from 'react-router-dom';



import { menuData } from '../data/menuData';



import useSEO from '../hooks/useSEO';
import { CAFE_INFO } from '../config/cafeInfo';
import { MenuLineIcon } from '../components/MenuIcons';







const HERO_FRAPPE_IMAGE = '/images/home/hero-frappe-clean.png';

const HOUSE_FAVORITES_LOOKBOOK = [
  {
    category: 'Classic Cold',
    name: 'Classic Cold Coffee',
    fallbackPrice: 139,
    desc: 'Thick cold coffee blended with chocolate sauce.',
    served: 'Chilled, blended',
    image: '/images/home/cutout-cold-coffee.png',
    alt: 'Classic Cold Coffee served chilled at The Moras Cafe',
  },
  {
    category: 'Bakery & Buns',
    name: 'Moras Royal Milk Bun',
    fallbackPrice: 99,
    desc: 'Warm glazed milk bun, toasted almond flakes, sweet cream.',
    served: 'Warm, glazed',
    image: '/images/home/cutout-milk-bun.png',
    alt: 'Moras Royal Milk Bun topped with toasted almond flakes in sweet cream',
  },
  {
    category: 'Pizza',
    name: 'Tandoori Paneer Pizza',
    fallbackPrice: 199,
    desc: 'Spiced paneer, capsicum, onions, melted mozzarella.',
    served: 'Freshly baked',
    image: '/images/home/cutout-tandoori-pizza.png',
    alt: 'Tandoori Paneer Pizza with spiced paneer and melted mozzarella',
  },
  {
    category: 'Pasta',
    name: 'Creamy Pasta with Garlic Bread',
    fallbackPrice: 249,
    desc: 'Creamy herb pasta, melted cheese, toasted garlic bread.',
    served: 'Hot with garlic bread',
    image: '/images/home/cutout-creamy-pasta.png',
    alt: 'Creamy Pasta with Garlic Bread topped with melted cheese',
  },
];

const CAFE_SPACES_STRIPS = [
  {
    title: 'The Espresso Bar',
    subtitle: 'Wooden counter, house syrups & sunlit courtyard',
    image: '/images/home/hero-slides/slide-9-bar-exterior.jpg',
    alt: 'Wooden Coffee Mocktail Juice bar and sunlit outdoor table at The Moras Cafe',
  },
  {
    title: 'Night Garden Seating',
    subtitle: 'Warm pendant lights, greenery, and cool evening air',
    image: '/images/instagram/garden_night_seating.webp',
    alt: 'Evening garden seating under pendant lights at The Moras Cafe',
  },
  {
    title: 'The Mural Patio',
    subtitle: 'Afternoon coffee by the painted patio wall',
    image: '/images/instagram/manju_duddagi.webp',
    alt: 'Outdoor seating next to the coffee mural wall at The Moras Cafe',
  },
  {
    title: 'MORAS LIVE & Celebrations',
    subtitle: 'Open-mic nights, music, and birthday setups',
    image: '/images/home/hero-slides/slide-2-backdrop.jpg',
    alt: 'The Moras Cafe Moments Worth Remembering event space backdrop',
  },
];

const FEATURED_CATEGORIES = [



  { image: '/ColdCoffee.webp', label: 'Classic Cold', category: 'Classic Cold' },



  { image: '/HotCoffee.webp', label: 'Classic Hot', category: 'Classic Hot' },



  { image: '/Milkshake.webp', label: 'Milkshakes', category: 'Milk Shakes' },



  { image: '/Tea & Beverages.webp', label: 'Matcha & Tea', category: 'Matcha (Special)' },



  { image: '/images/home/pizza_mojitos_table.webp', label: 'Pizzas', category: 'Pizza' },



  { image: '/images/menu/burger.webp', label: 'Burgers', category: 'Burgers' },



  { image: '/Veg Club Sandwich.webp', label: 'Sandwiches', category: 'Sandwiches' },



  { image: '/Maggie.webp', label: 'Maggi', category: 'Maggi' },



  { image: '/momos.webp', label: 'Momos', category: 'Momos' },



  { image: '/Fries & Snacks.webp', label: 'Fries & Snacks', category: 'Fries' },



];







const FAVORITES_CONFIG = [



  {

    category: 'Classic Cold',

    name: 'Classic Cold Coffee',

    slotType: 'coffee-placeholder',

    /* Placeholder slot ready for upcoming raw evening coffee/espresso close-up */

    image: '/ColdCoffee.webp',

    desc: 'Thick cold coffee blended with chocolate sauce.'

  },

  {

    category: 'Bakery & Buns',

    name: 'Moras Royal Milk Bun',

    fallbackPrice: 99,

    image: '/images/home/royal-milk-bun.jpg',

    desc: 'Warm glazed milk bun topped with toasted almond flakes in sweet cream.'

  },

  {

    category: 'Pasta',

    name: 'Creamy Pasta with Garlic Bread',

    fallbackPrice: 249,

    image: '/images/home/creamy-pasta-45.jpg',

    desc: 'Creamy herb pasta topped with melted cheese and toasted garlic bread.'

  },

  {

    category: 'Pizza',

    name: 'Tandoori Paneer Pizza',

    image: '/Tandoori Paneer Pizza.webp',

    desc: 'Spiced paneer, capsicum, onions, and melted mozzarella.'

  },



  {



    category: 'Burgers',



    name: 'Paneer Burger',



    badge: 'Must Try',



    image: '/images/menu/burger.webp',



    desc: 'Crispy paneer patty with fresh lettuce, onions, sliced tomatoes, and creamy signature burger sauces.'



  },



  {



    category: 'Maggi',



    name: 'Our Special Maggi',



    badge: 'Best Seller',



    image: '/images/menu/items/B&M Signature Maggi.webp',



    desc: 'Our signature masala Maggi loaded with sweet corn, green peas, carrots, herbs and naturally melted cheese.'



  }



];







const VERIFIED_HOME_REVIEWS = [



  {



    name: 'Govindraj Pujari',



    initials: 'GP',



    rating: 5,



    date: 'Google Review, Aug 2026',



    text: 'Best place... the spot! 😊 Great ambiance, tasty brews, and chill vibes. You and your squad will have a blast there!'



  },



  {



    name: 'Priya S.',



    initials: 'PS',



    rating: 5,



    date: 'Google Review, Nov 2026',



    text: 'Food is very delicious and highly recommended. The paneer pizza was absolutely loaded with toppings. Will definitely come back!'



  },



  {



    name: 'Sagar Lamani',



    initials: 'SL',



    rating: 5,



    date: 'Google Review, Dec 2026',



    text: 'Good taste and nice atmosphere. Perfect place to dine in with friends after a long day in Vijayapura.'



  }



];















function StatCounter({ targetValue, duration = 2000 }) {



  const [count, setCount] = useState(0);



  const [hasStarted, setHasStarted] = useState(false);







  useEffect(() => {



    if (typeof window === 'undefined' || !window.IntersectionObserver) {



      setHasStarted(true);



      return;



    }







    const observer = new IntersectionObserver(



      ([entry]) => {



        if (entry.isIntersecting) {



          setHasStarted(true);



        }



      },



      { threshold: 0.1 }



    );







    const element = document.getElementById(`stat-counter-${targetValue}`);



    if (element) {



      observer.observe(element);



    }







    return () => {



      if (element) {



        observer.unobserve(element);



      }



    };



  }, [targetValue]);







  useEffect(() => {



    if (!hasStarted) return;







    const isFloat = /^[0-9]+\.[0-9]+/.test(targetValue);



    const isInt = /^[0-9]+/.test(targetValue);



    



    if (!isFloat && !isInt) {



      setCount(targetValue);



      return;



    }







    const numericValue = parseFloat(targetValue.match(/^[0-9.]+/)[0]);



    const suffix = targetValue.replace(/^[0-9.]+/, '');



    



    let start = 0;



    const steps = 60; // 60 frames



    const increment = numericValue / steps;



    let currentStep = 0;







    const timer = setInterval(() => {



      currentStep++;



      const nextVal = increment * currentStep;



      if (currentStep >= steps) {



        clearInterval(timer);



        setCount(targetValue);



      } else {



        if (isFloat) {



          setCount(`${nextVal.toFixed(1)}${suffix}`);



        } else {



          setCount(`${Math.floor(nextVal)}${suffix}`);



        }



      }



    }, duration / steps);







    return () => clearInterval(timer);



  }, [hasStarted, targetValue, duration]);







  return <span id={`stat-counter-${targetValue}`}>{count || targetValue}</span>;



}



const CAFE_MOOD_MODES = [
  {
    key: 'COMFORT FOOD',
    line: 'Freshly baked pure-veg pizzas, creamy pasta with garlic toast, and chilled mojitos under ₹200.',
    cta: 'Explore Menu →',
    to: '/menu',
    image: '/images/home/hero-slides/slide-5-mocktails-pizza.jpg',
    objectPosition: 'center 52%',
    isSticker: false,
    alt: 'Strawberry Mojito, Blue Curacao Mojito, and freshly baked pure-veg pizza at The Moras Cafe',
  },
  {
    key: 'GARDEN',
    line: 'Leafy shade by afternoon, warm pendant lights and board games after sunset.',
    cta: 'See Moments →',
    to: '/moments',
    image: '/images/instagram/garden_night_seating.webp',
    objectPosition: 'center center',
    isSticker: false,
    alt: 'Evening pendant lights over the open-air garden courtyard at The Moras Cafe',
  },
  {
    key: 'MORAS LIVE',
    line: 'Open mic nights for poetry, acoustic music, rap, and stand-up in Vijayapura.',
    cta: 'Explore MORAS LIVE →',
    to: '/moras-live',
    image: '/images/moras-live/season1-ka28-stage-photo.jpg',
    objectPosition: 'center 22%',
    isSticker: false,
    alt: 'Live rap and open mic performance on stage at MORAS LIVE Season 1, The Moras Cafe',
  },
];

function Home({ openReserve }) {
  const [heroScrollScale, setHeroScrollScale] = useState(1);
  const [activeMoodIdx, setActiveMoodIdx] = useState(0);
  const [activeFavoriteIdx, setActiveFavoriteIdx] = useState(0);
  const [gardenMood, setGardenMood] = useState('afternoon');
  const [activeSpaceIdx, setActiveSpaceIdx] = useState(0);
  const spaceStripRefs = useRef([]);
  const manualSpaceTapScrollY = useRef(null);

  const handleSelectSpace = (idx) => {
    setActiveSpaceIdx(idx);
    manualSpaceTapScrollY.current = window.scrollY;
  };

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;

    let rafId = null;
    const updateHeroScale = () => {
      rafId = null;
      const progress = Math.min(1, Math.max(0, window.scrollY / 380));
      const nextScale = Number((1 + progress * 0.16).toFixed(4));
      setHeroScrollScale((prev) => (prev === nextScale ? prev : nextScale));
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateHeroScale);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;

    let rafId = null;
    const updateActiveOnMobileScroll = () => {
      rafId = null;
      if (window.innerWidth > 900) return;

      if (manualSpaceTapScrollY.current !== null) {
        if (Math.abs(window.scrollY - manualSpaceTapScrollY.current) < window.innerHeight * 0.3) {
          return;
        }
        manualSpaceTapScrollY.current = null;
      }

      const targetY = window.innerHeight * 0.55;
      let bestIdx = -1;
      let bestDist = Infinity;

      spaceStripRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        const center = rect.top + rect.height / 2;
        const dist = Math.abs(center - targetY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });

      if (bestIdx !== -1) {
        setActiveSpaceIdx((prev) => (prev === bestIdx ? prev : bestIdx));
      }
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateActiveOnMobileScroll);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const resolvedLookbook = HOUSE_FAVORITES_LOOKBOOK.map((cfg) => {
    const found = (menuData[cfg.category] || []).find((item) => item.name === cfg.name);
    const livePrice = found?.price ?? found?.priceM ?? cfg.fallbackPrice;
    return {
      ...cfg,
      price: `₹${livePrice}`,
    };
  });

  useSEO({
    isHome: true,
    description: 'Welcome to The Moras Cafe in Vijayapura. Enjoy freshly brewed robusta coffee, pizzas, pasta, sizzling brownie, and cozy ambiance.'
  });











  const favorites = FAVORITES_CONFIG.map(config => {



    const categoryItems = menuData[config.category] || [];



    const dbItem = categoryItems.find(item => item.name === config.name);

    if (!dbItem && !config.fallbackPrice) return null;

    let price = dbItem ? dbItem.price : config.fallbackPrice;

    let variant = '';

    if (dbItem?.multi) {

      price = dbItem.priceM;

      variant = 'M';

    } else if (dbItem?.tempVariant) {

      price = dbItem.priceHot || dbItem.price;

      variant = 'Hot';

    }



    



    return {
      name: dbItem?.name || config.name,



      price: price,



      emoji: dbItem?.emoji || '',

      badge: config.badge,

      desc: config.desc || dbItem?.desc || '',



      image: config.image,



      item: {
        name: dbItem?.name || config.name,
        price: price,
        emoji: dbItem?.emoji || '',
        desc: dbItem?.desc || config.desc,
        ...(dbItem?.multi ? { variant } : {})
      }



    };



  }).filter(Boolean);















  // In-page Reservation State



  const [resName, setResName] = useState('');



  const [resPhone, setResPhone] = useState('');



  const [resGuests, setResGuests] = useState('2');



  const [resDate, setResDate] = useState('');



  const [resTime, setResTime] = useState('');



  const [resNotes, setResNotes] = useState('');



  const [resSuccess, setResSuccess] = useState(false);



  const [resError, setResError] = useState('');























  const handleInPageReserve = (e) => {



    e.preventDefault();



    if (!resName.trim() || !resPhone.trim() || !resDate || !resTime) {



      setResError('Please fill in all required fields.');



      return;



    }







    const cleanedPhone = resPhone.replace(/\D/g, '');



    if (cleanedPhone.length < 10) {



      setResError('Please enter a valid 10-digit phone number.');



      return;



    }







    if (Number(resGuests) < 1) {



      setResError('Number of guests must be at least 1.');



      return;



    }







    setResSuccess(true);



    setResError('');



  };







  const resetResForm = () => {



    setResName('');



    setResPhone('');



    setResGuests('2');



    setResDate('');



    setResTime('');



    setResNotes('');



    setResSuccess(false);



    setResError('');



  };







  return (



    <div className="home-page-editorial">



      {/* MOBILE-ONLY GARDEN HERO (max-width: 767px) */}
      <section className="mobile-garden-hero" aria-label="The Moras Cafe Garden Hero">
        <div className="mobile-garden-hero-scrim" aria-hidden="true" />
        <div className="mobile-garden-hero-inner">
          <div className="mobile-hero-eyebrow-row">
            <span className="mobile-hero-eyebrow-text">CAFÉ • PURE VEG • GARDEN DINING</span>
            <span className="mobile-hero-eyebrow-rule" aria-hidden="true" />
          </div>

          <p className="mobile-garden-hero-title" role="heading" aria-level="1">
            A little escape.
            <br />
            <em>A lot of flavour.</em>
          </p>

          <p className="mobile-garden-hero-desc">
            Discover thoughtfully crafted coffee, comforting vegetarian food and beautiful garden experiences.
          </p>

          <Link to="/menu" className="mobile-garden-hero-cta">
            EXPLORE OUR MENU <span aria-hidden="true">→</span>
          </Link>
        </div>

        <a
          href="#mobile-feature-strip"
          className="mobile-hero-scroll-cue"
          aria-label="Scroll down to highlights"
        >
          <span aria-hidden="true">↓</span>
        </a>

        <svg
          className="mobile-hero-wave-svg"
          viewBox="0 0 390 76"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,6 C78,44 148,54 226,32 C292,14 342,20 390,34 L390,76 L0,76 Z"
            fill="#F5EFE4"
          />
        </svg>
      </section>

      {/* MOBILE-ONLY 4 FEATURE HIGHLIGHTS BELOW CURVED IVORY WAVE */}
      <section id="mobile-feature-strip" className="mobile-feature-strip" aria-label="Cafe Highlights">
        <div className="mobile-feature-grid">
          <div className="mobile-feature-item">
            <svg className="mobile-feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M17 8h1a4 4 0 0 1 0 8h-1" />
              <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
              <line x1="6" y1="2" x2="6" y2="4" />
              <line x1="10" y1="2" x2="10" y2="4" />
              <line x1="14" y1="2" x2="14" y2="4" />
            </svg>
            <span className="mobile-feature-label">Specialty Coffee</span>
          </div>

          <div className="mobile-feature-item">
            <svg className="mobile-feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
            </svg>
            <span className="mobile-feature-label">Pure Veg</span>
          </div>

          <div className="mobile-feature-item">
            <svg className="mobile-feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 22v-7" />
              <path d="M17 15H7l5-9 5 9Z" />
              <path d="M15 9H9l3-5 3 5Z" />
            </svg>
            <span className="mobile-feature-label">Garden Seating</span>
          </div>

          <div className="mobile-feature-item">
            <svg className="mobile-feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3l1.9 4.6L18.5 9l-4.6 1.9L12 15.5l-1.9-4.6L5.5 9l4.6-1.4L12 3z" />
              <path d="M5 18l.9 2.1L8 21l-2.1.9L5 24l-.9-2.1L2 21l2.1-.9L5 18z" />
            </svg>
            <span className="mobile-feature-label">Celebrate with Us</span>
          </div>
        </div>
      </section>

      {/* CHAPTER 1: FULL-BLEED FOREST GREEN POSTER HERO (DESKTOP & TABLET) */}
      <section className="hero-editorial-section hero-poster-green" aria-label="Hero">
        <div className="hero-bean-container">
          <h1 className="hero-poster-backdrop-title">
            <span className="hero-backdrop-eyebrow">OPEN-AIR</span>
            <span className="hero-backdrop-main">COFFEE &amp; PURE VEG.</span>
          </h1>

          <div className="hero-bean-lower">
            {/* Left beside the Frappe: Rating, hours & CTAs */}
            <div className="hero-bean-actions-col">
              <p className="hero-poster-meta">
                <span className="hero-meta-rating">4.4 on Google</span>
                <span className="hero-meta-dot" aria-hidden="true"> · </span>
                <span className="hero-meta-hours">Open Daily 10:00 AM - 10:30 PM</span>
              </p>

              <div className="hero-editorial-actions hero-bean-cta-stack">
                <Link to="/menu" className="btn-poster-ivory">
                  Explore Our Menu →
                </Link>
                <Link to="/reserve" className="hero-poster-secondary-link">
                  Birthday Setup - ₹199 →
                </Link>
              </div>
            </div>

            {/* Right overlapping slightly onto headline backdrop: Mocha Frappe */}
            <div
              className="hero-photo-stage hero-frappe-stage"
              style={{ transform: `scale(${heroScrollScale})`, transformOrigin: 'center bottom' }}
            >
              <img
                src={HERO_FRAPPE_IMAGE}
                alt="Mocha Frappe topped with whipped cream and chocolate drizzle in a branded The Moras Cafe cup"
                className="hero-frappe-img"
                loading="eager"
                decoding="async"
                draggable={false}
              />
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE BURGUNDY SELECTOR BAND (ESPRESSO / GARDEN / MORAS LIVE) */}
      <section className="mood-poster-section" aria-label="How will you spend your evening?">
        <div className="editorial-container-wide">
          <p className="mood-poster-kicker">What brings you in?</p>
          <div className="mood-poster-grid">
            <div className="mood-poster-words" role="tablist" aria-label="Cafe experiences">
              {CAFE_MOOD_MODES.map((mode, idx) => {
                const isActive = idx === activeMoodIdx;
                return (
                  <button
                    key={mode.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`mood-poster-word${isActive ? ' is-active' : ''}`}
                    onMouseEnter={() => setActiveMoodIdx(idx)}
                    onClick={() => setActiveMoodIdx(idx)}
                  >
                    {mode.key}
                  </button>
                );
              })}
            </div>

            <div className="mood-poster-detail" role="tabpanel">
              <img
                key={CAFE_MOOD_MODES[activeMoodIdx].image}
                src={CAFE_MOOD_MODES[activeMoodIdx].image}
                alt={CAFE_MOOD_MODES[activeMoodIdx].alt}
                className={`mood-poster-img${CAFE_MOOD_MODES[activeMoodIdx].isSticker ? ' mood-poster-img--sticker' : ''}`}
                style={{ objectPosition: CAFE_MOOD_MODES[activeMoodIdx].objectPosition || 'center center' }}
                loading="lazy"
                decoding="async"
              />
              <p className="mood-poster-line">{CAFE_MOOD_MODES[activeMoodIdx].line}</p>
              <Link to={CAFE_MOOD_MODES[activeMoodIdx].to} className="btn-poster-gold">
                {CAFE_MOOD_MODES[activeMoodIdx].cta}
              </Link>
            </div>
          </div>
        </div>
        <svg
          className="mood-poster-torn-edge"
          viewBox="0 0 1440 64"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,64 L0.0,47.0 L9.0,46.3 L18.0,45.9 L27.0,50.5 L36.0,50.9 L45.0,44.8 L54.0,45.2 L63.0,45.7 L72.0,47.9 L81.0,42.9 L90.0,48.9 L99.0,48.1 L108.0,46.0 L117.0,50.0 L126.0,43.9 L135.0,50.8 L144.0,46.3 L153.0,44.9 L162.0,50.2 L171.0,44.3 L180.0,44.2 L189.0,50.3 L198.0,49.5 L207.0,48.8 L216.0,49.3 L225.0,45.9 L234.0,47.1 L243.0,49.6 L252.0,49.2 L261.0,46.9 L270.0,45.8 L279.0,44.0 L288.0,44.3 L297.0,41.4 L306.0,42.6 L315.0,43.7 L324.0,45.7 L333.0,44.1 L342.0,42.7 L351.0,44.8 L360.0,45.6 L369.0,45.1 L378.0,42.5 L387.0,41.2 L396.0,42.6 L405.0,47.6 L414.0,43.5 L423.0,44.2 L432.0,46.3 L441.0,40.2 L450.0,38.4 L459.0,39.2 L468.0,39.2 L477.0,44.4 L486.0,42.8 L495.0,41.6 L504.0,39.4 L513.0,42.8 L522.0,37.7 L531.0,37.2 L540.0,38.3 L549.0,39.1 L558.0,41.2 L567.0,35.8 L576.0,41.3 L585.0,37.2 L594.0,31.7 L603.0,33.5 L612.0,37.0 L621.0,37.6 L630.0,32.0 L639.0,34.1 L648.0,38.5 L657.0,37.8 L666.0,36.6 L675.0,30.8 L684.0,34.6 L693.0,33.1 L702.0,31.3 L711.0,29.2 L720.0,31.3 L729.0,33.1 L738.0,33.9 L747.0,28.9 L756.0,29.0 L765.0,33.2 L774.0,32.5 L783.0,28.5 L792.0,29.9 L801.0,26.1 L810.0,30.6 L819.0,30.2 L828.0,28.0 L837.0,22.9 L846.0,23.5 L855.0,30.2 L864.0,31.0 L873.0,24.9 L882.0,22.7 L891.0,30.7 L900.0,22.4 L909.0,25.2 L918.0,22.9 L927.0,26.8 L936.0,21.8 L945.0,24.4 L954.0,22.4 L963.0,26.8 L972.0,21.9 L981.0,23.9 L990.0,25.1 L999.0,20.1 L1008.0,26.8 L1017.0,24.0 L1026.0,22.3 L1035.0,19.7 L1044.0,20.3 L1053.0,21.5 L1062.0,20.1 L1071.0,19.9 L1080.0,19.3 L1089.0,19.8 L1098.0,24.8 L1107.0,22.5 L1116.0,19.6 L1125.0,22.8 L1134.0,17.6 L1143.0,24.6 L1152.0,21.8 L1161.0,22.2 L1170.0,23.5 L1179.0,18.7 L1188.0,17.7 L1197.0,20.4 L1206.0,20.7 L1215.0,23.4 L1224.0,24.6 L1233.0,17.8 L1242.0,19.4 L1251.0,23.6 L1260.0,18.9 L1269.0,18.2 L1278.0,20.2 L1287.0,19.1 L1296.0,20.7 L1305.0,20.3 L1314.0,23.5 L1323.0,19.1 L1332.0,24.5 L1341.0,23.2 L1350.0,26.1 L1359.0,23.3 L1368.0,18.1 L1377.0,19.2 L1386.0,19.8 L1395.0,17.2 L1404.0,21.7 L1413.0,18.7 L1422.0,22.6 L1431.0,19.7 L1440.0,23.8 L1440,64 Z"
            fill="#F5EFE4"
          />
        </svg>
      </section>







      {/* SCREEN 2: HOUSE FAVORITES (TASTING-MENU LOOKBOOK) */}
      <section className="section-editorial signatures-section" aria-labelledby="house-favorites-heading">
        <div className="editorial-container-wide">
          <div className="section-header-left">
            <h2 id="house-favorites-heading" className="editorial-heading">House Favorites</h2>
            <p className="section-sublead">What Vijayapura orders most. Select any dish below or view the full menu.</p>
          </div>

          <div className="lookbook-grid">
            <div className="lookbook-photo-plate">
              <img
                key={resolvedLookbook[activeFavoriteIdx].image}
                src={resolvedLookbook[activeFavoriteIdx].image}
                alt={resolvedLookbook[activeFavoriteIdx].alt}
                className="lookbook-plate-img"
                loading="lazy"
                decoding="async"
              />
              <div className="lookbook-plate-caption">
                <span>{resolvedLookbook[activeFavoriteIdx].name}</span>
                <span className="lookbook-plate-served">{resolvedLookbook[activeFavoriteIdx].served}</span>
              </div>
            </div>

            <div className="lookbook-ledger">
              {resolvedLookbook.map((item, idx) => {
                const isActive = idx === activeFavoriteIdx;
                return (
                  <div
                    key={item.name}
                    className={`lookbook-row${isActive ? ' is-active' : ''}`}
                    onMouseEnter={() => setActiveFavoriteIdx(idx)}
                  >
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="lookbook-row-mobile-img"
                      loading="lazy"
                      decoding="async"
                    />
                    <button
                      type="button"
                      className="lookbook-row-trigger"
                      onClick={() => setActiveFavoriteIdx(idx)}
                      aria-pressed={isActive}
                    >
                      <div className="lookbook-row-head">
                        <span className="lookbook-row-name">{item.name}</span>
                        <span className="lookbook-row-price">{item.price}</span>
                      </div>
                      <p className="lookbook-row-desc">{item.desc}</p>
                    </button>
                    <Link to={`/menu?category=${encodeURIComponent(item.category)}`} className="lookbook-order-link">
                      View in Menu →
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SCREEN 3: OPEN-AIR GARDEN SEATING (AFTERNOON SHADE / EVENING LIGHTS TOGGLE) */}
      <section className="garden-seating-section" aria-labelledby="garden-seating-heading">
        <div className="fullbleed-photo-wrap garden-crossfade-wrap">
          <img
            src="/images/home/hero-slides/slide-1-patio.jpg"
            alt="Open-air garden courtyard seating under shade trees in the afternoon at The Moras Cafe, Vijayapura"
            className={`fullbleed-photo garden-crossfade-img${gardenMood === 'afternoon' ? ' is-visible' : ''}`}
            loading="lazy"
            decoding="async"
          />
          <img
            src="/images/instagram/garden_night_seating.webp"
            alt="Open-air garden courtyard lit by warm evening pendant bulbs at The Moras Cafe, Vijayapura"
            className={`fullbleed-photo garden-crossfade-img${gardenMood === 'evening' ? ' is-visible' : ''}`}
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="editorial-container-wide">
          <div className="garden-header-row">
            <div className="single-col-65">
              <h2 id="garden-seating-heading" className="editorial-heading">Open-Air Garden Seating</h2>
              <p className="editorial-body-65">
                Leafy shade by afternoon, warm pendant lights after sunset, and plenty of room for your group in Vijayapura. Good coffee, pure-veg comfort food under ₹200, Jain options on request, no table time limit, and board games like chess and Uno at the tables.
              </p>
            </div>
            <div className="garden-mood-toggle" role="group" aria-label="Courtyard time of day">
              <button
                type="button"
                className={`garden-mood-btn${gardenMood === 'afternoon' ? ' is-active' : ''}`}
                onClick={() => setGardenMood('afternoon')}
                aria-pressed={gardenMood === 'afternoon'}
              >
                Afternoon Shade
              </button>
              <button
                type="button"
                className={`garden-mood-btn${gardenMood === 'evening' ? ' is-active' : ''}`}
                onClick={() => setGardenMood('evening')}
                aria-pressed={gardenMood === 'evening'}
              >
                Evening Lights
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SCREEN 4: AROUND THE CAFE (EXPANDING PHOTO STRIPS) */}
      <section className="around-section" aria-labelledby="around-cafe-heading">
        <div className="editorial-container-wide">
          <div className="around-main-col around-main-col--triptych">
              <h2 id="around-cafe-heading" className="editorial-heading">Around the Cafe</h2>
              <p className="section-sublead">From the espresso bar to evening garden tables. Hover or tap a space to expand.</p>

              <div className="expanding-strips" role="list">
                {CAFE_SPACES_STRIPS.map((strip, idx) => {
                  const isOpen = idx === activeSpaceIdx;
                  return (
                    <button
                      key={strip.title}
                      ref={(el) => { spaceStripRefs.current[idx] = el; }}
                      type="button"
                      className={`expanding-strip${isOpen ? ' is-open' : ''}`}
                      onMouseEnter={() => setActiveSpaceIdx(idx)}
                      onFocus={() => setActiveSpaceIdx(idx)}
                      onClick={() => handleSelectSpace(idx)}
                      aria-expanded={isOpen}
                    >
                      <img
                        src={strip.image}
                        alt={strip.alt}
                        className="expanding-strip-img"
                        loading="lazy"
                        decoding="async"
                      />
                      <div className="expanding-strip-scrim">
                        <strong className="expanding-strip-title">{strip.title}</strong>
                        <span className="expanding-strip-sub">{strip.subtitle}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="around-action-wrap">
                <Link to="/moments" className="editorial-text-link">
                  Explore Guest Moments →
                </Link>
              </div>
            </div>
        </div>
      </section>

      {/* SCREEN 5: FROM OUR REGULARS (4-COL HEADING / 7-COL QUOTES, NO LEFT STRIPE) */}
      <section className="regulars-section" aria-labelledby="regulars-heading">
        <div className="editorial-container-wide">
          <div className="regulars-split-grid">
            <div className="regulars-heading-col">
              <h2 id="regulars-heading" className="editorial-heading">From Our Regulars</h2>
              <p className="regulars-proof-fact">4.4 out of 5 across 14 Google Reviews</p>
              <Link to="/reviews" className="editorial-text-link">
                Read all Google reviews →
              </Link>
            </div>

            <div className="regulars-quotes-col">
              {VERIFIED_HOME_REVIEWS.map((review, idx) => (
                <blockquote key={idx} className="regular-quote-item">
                  <p className="regular-quote-text">&ldquo;{review.text}&rdquo;</p>
                  <footer className="regular-quote-meta">
                    <span className="regular-quote-author">{review.name}</span>
                    <span className="regular-quote-date">{review.date}</span>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SCREEN 6: CELEBRATING A BIRTHDAY WITH YOUR GROUP? (FULL-WIDTH PHOTO ON MOBILE, 2-COL GRID ON DESKTOP) */}
      <section className="birthday-callout-section" aria-labelledby="birthday-heading">
        <div className="birthday-desktop-grid">
          <div className="fullbleed-photo-wrap">
            <img
              src="/images/birthday_group_celebration.webp"
              alt="Group birthday cake cutting celebration in front of The Moras Cafe backdrop"
              className="fullbleed-photo birthday-celebration-photo"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="editorial-container-wide">
            <div className="single-col-65">
              <h2 id="birthday-heading" className="editorial-heading">Celebrating a birthday with your group?</h2>
              <p className="birthday-hero-line">
                Reserve an illuminated Happy Birthday backdrop and decorated garden table setup in Vijayapura for ₹199.
              </p>
              <div className="birthday-action-wrap">
                <Link
                  to="/reserve"
                  className="btn-editorial-primary"
                >
                  Reserve Birthday Table - ₹199
                </Link>
              </div>
            </div>
          </div>
        </div>
        <svg
          className="visit-torn-edge"
          viewBox="0 0 1440 64"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,64 L0.0,22.4 L9.0,19.1 L18.0,23.5 L27.0,18.7 L36.0,21.5 L45.0,24.8 L54.0,19.8 L63.0,20.3 L72.0,19.9 L81.0,22.6 L90.0,18.1 L99.0,23.3 L108.0,26.1 L117.0,20.7 L126.0,17.7 L135.0,24.6 L144.0,21.8 L153.0,23.6 L162.0,19.4 L171.0,17.8 L180.0,22.2 L189.0,24.8 L198.0,19.3 L207.0,20.1 L216.0,25.1 L225.0,21.9 L234.0,26.8 L243.0,22.4 L252.0,24.4 L261.0,21.8 L270.0,26.8 L279.0,22.9 L288.0,25.2 L297.0,22.4 L306.0,30.7 L315.0,22.7 L324.0,24.9 L333.0,31.0 L342.0,30.2 L351.0,23.5 L360.0,22.9 L369.0,28.0 L378.0,30.2 L387.0,30.6 L396.0,26.1 L405.0,29.9 L414.0,28.5 L423.0,32.5 L432.0,33.2 L441.0,29.0 L450.0,28.9 L459.0,33.9 L468.0,33.1 L477.0,31.3 L486.0,29.2 L495.0,31.3 L504.0,33.1 L513.0,34.6 L522.0,30.8 L531.0,36.6 L540.0,37.8 L549.0,38.5 L558.0,34.1 L567.0,32.0 L576.0,37.6 L585.0,37.0 L594.0,33.5 L603.0,31.7 L612.0,37.2 L621.0,41.3 L630.0,35.8 L639.0,41.2 L648.0,39.1 L657.0,38.3 L666.0,37.2 L675.0,37.7 L684.0,42.8 L693.0,39.4 L702.0,41.6 L711.0,42.8 L720.0,44.4 L729.0,39.2 L738.0,39.2 L747.0,38.4 L756.0,40.2 L765.0,46.3 L774.0,44.2 L783.0,43.5 L792.0,47.6 L801.0,42.6 L810.0,41.2 L819.0,42.5 L828.0,45.1 L837.0,45.6 L846.0,44.8 L855.0,42.7 L864.0,44.1 L873.0,45.7 L882.0,43.7 L891.0,42.6 L900.0,41.4 L909.0,44.3 L918.0,44.0 L927.0,45.8 L936.0,46.9 L945.0,49.2 L954.0,49.6 L963.0,47.1 L972.0,45.9 L981.0,49.3 L990.0,48.8 L999.0,49.5 L1008.0,50.3 L1017.0,44.2 L1026.0,44.3 L1035.0,50.2 L1044.0,44.9 L1053.0,46.3 L1062.0,50.8 L1071.0,43.9 L1080.0,50.0 L1089.0,46.0 L1098.0,48.1 L1107.0,48.9 L1116.0,42.9 L1125.0,47.9 L1134.0,45.7 L1143.0,45.2 L1152.0,44.8 L1161.0,50.9 L1170.0,50.5 L1179.0,45.9 L1188.0,46.3 L1197.0,47.0 L1260.0,44.2 L1350.0,46.5 L1440.0,43.5 L1440,64 Z"
            fill="#123F3D"
          />
        </svg>
      </section>

      {/* SCREEN 7: VISIT THE MORAS CAFE (TAPPABLE LARGEST TEXT ON BRAND GREEN FIELD) */}
      <section id="location" className="visit-section" aria-labelledby="visit-heading">
        <div className="visit-emblem-watermark" aria-hidden="true" />
        <div className="editorial-container-wide">
          <h2 id="visit-heading" className="visit-heading-on-dark">Visit The Moras Cafe</h2>

          <div className="visit-desktop-split">
            <div className="visit-details-col">
              <div className="visit-tappable-list">
                <div className="visit-tappable-item">
                  <span className="visit-tappable-label">Address</span>
                  <a
                    href={CAFE_INFO.mapsDirectionsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="visit-tappable-large"
                  >
                    {CAFE_INFO.fullAddress}
                  </a>
                </div>

                <div className="visit-tappable-item">
                  <span className="visit-tappable-label">Opening Hours</span>
                  <span className="visit-tappable-large">
                    Open Daily, 10:00 AM - 10:30 PM (All 7 Days)
                  </span>
                </div>

                <div className="visit-tappable-item">
                  <span className="visit-tappable-label">Phone</span>
                  <a href={CAFE_INFO.phoneHref} className="visit-tappable-large">
                    {CAFE_INFO.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="visit-cta-wrap">
                <a
                  href={CAFE_INFO.mapsDirectionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-visit-ivory"
                >
                  Get Directions ↗
                </a>
                <a
                  href={CAFE_INFO.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="hero-poster-secondary-link visit-whatsapp-btn"
                >
                  WhatsApp Us ↗
                </a>
              </div>
            </div>

            <div className="visit-map-preview-wrap">
              <iframe
                title="The Moras Cafe on Google Maps"
                src="https://www.google.com/maps?q=The+Moras+Cafe,+At+Udayshree+Sports+Academy,+Solapur+Rd,+Vijayapura,+KA+586103&output=embed"
                className="visit-map-iframe"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>
    </div>



  );



}







export default Home;




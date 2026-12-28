import { useEffect, useRef, useState } from 'react';



import { Link } from 'react-router-dom';



import { menuData } from '../data/menuData';



import useSEO from '../hooks/useSEO';
import { CAFE_INFO } from '../config/cafeInfo';
import { MenuLineIcon } from '../components/MenuIcons';







const HERO_SLIDES = [
  {
    type: 'image',
    src: '/images/home/hero-slides/slide-1-patio.jpg',
    alt: 'Outdoor garden patio beneath leafy trees with wooden coffee bar and white seating at The Moras Cafe',
    title: 'Garden Courtyard',
    subtitle: 'Open-air tables under the trees in Vijayapura',
    objectPosition: 'center 55%',
  },
  {
    type: 'video',
    src: '/images/home/hero-slides/slide-4-espresso.mp4',
    alt: 'Fresh double-spout robusta espresso pulling into a white The Moras Cafe cup',
    title: 'Double-Spout Extraction',
    subtitle: 'Rich crema straight into the cup',
    objectPosition: 'center 55%',
  },
  {
    type: 'image',
    src: '/images/home/hero-slides/slide-7-pasta.jpg',
    alt: 'Creamy Moras Special Pasta topped with melted cheese and garlic toast',
    title: 'Moras Special Pasta',
    subtitle: 'Creamy cheese sauce with toasted garlic bread',
    objectPosition: 'center 50%',
  },
  {
    type: 'image',
    src: '/images/home/hero-slides/slide-5-mocktails-pizza.jpg',
    alt: 'Collection of Strawberry Mojito, Blue Curacao Mojito, and freshly baked pure-veg pizza',
    title: 'Strawberry Mojito, Blue Curacao & Pizza',
    subtitle: 'Collection of chilled mocktails paired with freshly baked pure-veg pizza',
    objectPosition: 'center 52%',
  },
  {
    type: 'image',
    src: '/images/home/hero-slides/slide-2-backdrop.jpg',
    alt: 'The Moras Cafe Moments Worth Remembering event space backdrop for Moras Live and birthday celebrations',
    title: 'Moments Worth Remembering',
    subtitle: 'Our event space for Moras Live nights & birthday celebrations',
    objectPosition: 'center 42%',
  },
];

const HOUSE_FAVORITES_LOOKBOOK = [
  {
    category: 'Classic Cold',
    name: 'Classic Cold Coffee',
    fallbackPrice: 139,
    desc: 'Thick cold coffee blended with chocolate sauce.',
    served: 'Chilled, blended',
    image: '/ColdCoffee.webp',
    alt: 'Classic Cold Coffee served chilled at The Moras Cafe',
  },
  {
    category: 'Bakery & Buns',
    name: 'Moras Royal Milk Bun',
    fallbackPrice: 99,
    desc: 'Warm glazed milk bun, toasted almond flakes, sweet cream.',
    served: 'Warm, glazed',
    image: '/images/home/royal-milk-bun.jpg',
    alt: 'Moras Royal Milk Bun topped with toasted almond flakes in sweet cream',
  },
  {
    category: 'Pizza',
    name: 'Tandoori Paneer Pizza',
    fallbackPrice: 199,
    desc: 'Spiced paneer, capsicum, onions, melted mozzarella.',
    served: 'Freshly baked',
    image: '/Tandoori Paneer Pizza.webp',
    alt: 'Tandoori Paneer Pizza with spiced paneer and melted mozzarella',
  },
  {
    category: 'Pasta',
    name: 'Creamy Pasta with Garlic Bread',
    fallbackPrice: 249,
    desc: 'Creamy herb pasta, melted cheese, toasted garlic bread.',
    served: 'Hot with garlic bread',
    image: '/images/home/creamy-pasta-45.jpg',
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



    name: 'Our Special Maggie',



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



function Home({ openReserve }) {
  const [heroSlide, setHeroSlide] = useState(0);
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
  const [heroPaused, setHeroPaused] = useState(false);
  const heroDragStartX = useRef(null);

  const goPrevHeroSlide = () => {
    setHeroSlide(prev => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const goNextHeroSlide = () => {
    setHeroSlide(prev => (prev + 1) % HERO_SLIDES.length);
  };

  useEffect(() => {
    if (heroPaused) return undefined;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }
    const timer = setInterval(() => {
      setHeroSlide(prev => (prev + 1) % HERO_SLIDES.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [heroPaused]);

  const handleHeroPointerDown = e => {
    if (e.target.closest('button')) return;
    heroDragStartX.current = e.clientX;
    setHeroPaused(true);
  };

  const handleHeroPointerUp = e => {
    if (heroDragStartX.current === null) return;
    const deltaX = e.clientX - heroDragStartX.current;
    heroDragStartX.current = null;
    if (Math.abs(deltaX) >= 40) {
      if (deltaX < 0) goNextHeroSlide();
      else goPrevHeroSlide();
    }
    setHeroPaused(false);
  };

  const handleHeroKeyDown = e => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrevHeroSlide();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNextHeroSlide();
    }
  };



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



      {/* CHAPTER 1: THE HERO (First Screen: Headline, Counter Menu & Real Cafe Photo) */}
      <section className="hero-editorial-section" aria-label="Hero">
        <div className="hero-first-grid">
          {/* Left Column: Architectural Headline, Kannada Signature & Actions */}
          <div className="hero-editorial-copy">
            <span className="hero-kannada-signature" lang="kn">ದಿ ಮೊರಾಸ್ ಕೆಫೆ</span>
            <h1 className="hero-reference-brand-title">
              The Moras Cafe, Vijayapura
            </h1>

            <p className="hero-editorial-lead">
              Pure-veg robusta coffee, pasta, and pizza in an open-air garden, Vijayapura.
            </p>

            <div className="hero-editorial-rule" aria-hidden="true" />

            <p className="hero-proof-line">
              4.4 (14 Google Reviews), Open Daily 10:00 AM - 10:30 PM
            </p>

            <div className="hero-editorial-actions">
              <Link to="/menu" className="btn-editorial-primary">
                Explore Our Menu →
              </Link>
              <Link to="/reserve" className="editorial-text-link">
                Birthday Setup - ₹199 →
              </Link>
            </div>
          </div>

          {/* Right Column: Large Real Cafe Photo (Swipeable) */}
          <div
            className="hero-photo-stage"
            role="region"
            aria-roledescription="carousel"
            aria-label="The Moras Cafe photos"
            tabIndex={0}
            onKeyDown={handleHeroKeyDown}
            onMouseEnter={() => setHeroPaused(true)}
            onMouseLeave={() => {
              heroDragStartX.current = null;
              setHeroPaused(false);
            }}
            onPointerDown={handleHeroPointerDown}
            onPointerUp={handleHeroPointerUp}
            onPointerCancel={() => {
              heroDragStartX.current = null;
              setHeroPaused(false);
            }}
          >
            <div className="hero-carousel-viewport">
              <div
                className="hero-carousel-track"
                style={{ transform: `translate3d(-${heroSlide * 100}%, 0, 0)` }}
              >
                {HERO_SLIDES.map((slide, index) => (
                  <div
                    key={slide.src}
                    className="hero-carousel-slide"
                    aria-hidden={heroSlide !== index}
                  >
                    {slide.type === 'video' ? (
                      <video
                        src={slide.src}
                        autoPlay
                        muted
                        loop
                        playsInline
                        aria-label={slide.alt}
                        className="hero-carousel-media"
                        style={{ objectPosition: slide.objectPosition }}
                      />
                    ) : (
                      <img
                        src={slide.src}
                        alt={slide.alt}
                        className="hero-carousel-media"
                        style={{ objectPosition: slide.objectPosition }}
                        loading={index === 0 ? 'eager' : 'lazy'}
                        decoding="async"
                        draggable={false}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="hero-photo-controls">
              <button
                type="button"
                className="hero-photo-btn"
                onClick={goPrevHeroSlide}
                aria-label="Previous photo"
              >
                ←
              </button>
              <button
                type="button"
                className="hero-photo-btn"
                onClick={goNextHeroSlide}
                aria-label="Next photo"
              >
                →
              </button>
            </div>
          </div>
        </div>
      </section>







      {/* SCREEN 2: HOUSE FAVORITES (TASTING-MENU LOOKBOOK) */}
      <section className="section-editorial signatures-section" aria-labelledby="house-favorites-heading">
        <div className="editorial-container-wide">
          <div className="section-header-left">
            <h2 id="house-favorites-heading" className="editorial-heading">House Favorites</h2>
            <p className="section-sublead">What Vijayapura orders most. Select any dish to view at the counter.</p>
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
                    <Link to="/menu" className="lookbook-order-link">
                      View in Menu · {item.price} →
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
                Leafy shade by afternoon, warm pendant lights after sunset, and plenty of room for your group in Vijayapura. Good coffee, pure-veg comfort food under ₹200, and board games like chess and Uno at the tables.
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

      {/* SCREEN 6: CELEBRATING A BIRTHDAY WITH YOUR GROUP? (FULL-WIDTH PHOTO + 65CH COLUMN) */}
      <section className="birthday-callout-section" aria-labelledby="birthday-heading">
        <div className="fullbleed-photo-wrap">
          <img
            src="/images/home/hero-slides/slide-2-backdrop.jpg"
            alt="The Moras Cafe Moments Worth Remembering event backdrop for birthday setups and Moras Live"
            className="fullbleed-photo"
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
      </section>

      {/* SCREEN 7: VISIT THE MORAS CAFE (TAPPABLE LARGEST TEXT ON BRAND GREEN FIELD) */}
      <section id="location" className="visit-section" aria-labelledby="visit-heading">
        <div className="visit-emblem-watermark" aria-hidden="true" />
        <div className="editorial-container-wide">
          <h2 id="visit-heading" className="visit-heading-on-dark">Visit The Moras Cafe</h2>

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
          </div>
        </div>
      </section>
    </div>



  );



}







export default Home;




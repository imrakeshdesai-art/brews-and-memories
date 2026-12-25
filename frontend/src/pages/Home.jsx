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
    subtitle: 'Open-air tables under the trees on Solapur Rd',
    objectPosition: 'center 55%',
  },
  {
    type: 'image',
    src: '/images/home/hero-slides/slide-9-bar-exterior.jpg',
    alt: 'Wooden Coffee Mocktail Juice bar with syrups, espresso machine, and sunlit courtyard table',
    title: 'The Espresso Bar',
    subtitle: 'Wooden counter, house syrups & sunlit garden seating',
    objectPosition: 'center 48%',
  },
  {
    type: 'image',
    src: '/images/home/hero-slides/slide-10-espresso-machine.jpg',
    alt: 'Astoria commercial espresso machine at The Moras Cafe overlooking the courtyard',
    title: 'Astoria Espresso Machine',
    subtitle: 'Fresh robusta shots pulled to order all day',
    objectPosition: 'center 52%',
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
    src: '/images/home/hero-slides/slide-11-hot-chocolate.jpg',
    alt: 'Moras Special Hot Chocolate topped with shaved chocolate on a sunlit stone table',
    title: 'Moras Special Hot Chocolate',
    subtitle: 'Thick warm cocoa topped with shaved chocolate',
    objectPosition: 'center 54%',
  },
  {
    type: 'image',
    src: '/images/home/hero-slides/slide-12-mocha-frappe.jpg',
    alt: 'Mocha Frappe topped with whipped cream and sprinkles in a branded Moras Cafe cup',
    title: 'Mocha Frappe',
    subtitle: 'Blended cold coffee with chocolate drizzle & cream',
    objectPosition: 'center 46%',
  },
  {
    type: 'image',
    src: '/images/home/hero-slides/slide-3-bowl-coffee.jpg',
    alt: 'Moras Harvest Oats topped with fresh fruit and nuts alongside Cranberry Espresso in branded cups',
    title: 'Moras Harvest Oats with Cranberry Espresso',
    subtitle: 'Wholesome harvest oats with fruit & nuts paired with Cranberry Espresso',
    objectPosition: 'center 52%',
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
    src: '/images/home/hero-slides/slide-6-iced-drink.jpg',
    alt: 'Iced berry espresso drink on an outdoor table with the brick patio and mural behind',
    title: 'Iced Berry Espresso',
    subtitle: 'Cool afternoon pours on the brick-paved patio',
    objectPosition: 'center 56%',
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
    src: '/images/home/hero-slides/slide-2-backdrop.jpg',
    alt: 'The Moras Cafe Moments Worth Remembering event space backdrop for Moras Live and birthday celebrations',
    title: 'Moments Worth Remembering',
    subtitle: 'Our event space for Moras Live nights & birthday celebrations',
    objectPosition: 'center 42%',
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



    date: 'Google Review · Aug 2026',



    text: 'Best place... the spot! 😊 Great ambiance, tasty brews, and chill vibes. You and your squad will have a blast there!'



  },



  {



    name: 'Priya S.',



    initials: 'PS',



    rating: 5,



    date: 'Google Review · Nov 2026',



    text: 'Food is very delicious and highly recommended. The paneer pizza was absolutely loaded with toppings. Will definitely come back!'



  },



  {



    name: 'Sagar Lamani',



    initials: 'SL',



    rating: 5,



    date: 'Google Review · Dec 2026',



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



    description: 'Welcome to The Moras Cafe on Solapur Rd, Vijayapura. Enjoy freshly brewed robusta coffee, pizzas, pasta, sizzling brownie, and cozy ambiance.'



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



      {/* CHAPTER 1: THE HERO (Swipeable Full-Width Photo Carousel + Editorial Intro) */}
      <section className="hero-editorial-section" aria-label="Hero">
        <div
          className="hero-carousel-band"
          role="region"
          aria-roledescription="carousel"
          aria-label="The Moras Cafe highlights"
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
                  <div className="hero-carousel-caption">
                    <p className="hero-carousel-caption-title">{slide.title}</p>
                    <p className="hero-carousel-caption-sub">{slide.subtitle}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="hero-carousel-arrow hero-carousel-arrow--prev"
            onClick={goPrevHeroSlide}
            aria-label="Previous photo"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          <button
            type="button"
            className="hero-carousel-arrow hero-carousel-arrow--next"
            onClick={goNextHeroSlide}
            aria-label="Next photo"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>

          <div className="hero-carousel-dots" role="tablist" aria-label="Choose hero slide">
            {HERO_SLIDES.map((slide, index) => (
              <button
                key={slide.src}
                type="button"
                role="tab"
                aria-selected={heroSlide === index}
                aria-label={`Slide ${index + 1} of ${HERO_SLIDES.length}`}
                className={`hero-carousel-dot${heroSlide === index ? ' is-active' : ''}`}
                onClick={() => setHeroSlide(index)}
              />
            ))}
          </div>
        </div>

        <div className="hero-editorial-container">
          {/* Left Column: Brand Story & CTAs */}
          <div className="hero-editorial-copy">
            <div className="hero-brand-header">
              <span className="hero-kannada-eyebrow" lang="kn">ದಿ ಮೊರಾಸ್ ಕೆಫೆ</span>
              <h1 className="hero-reference-brand-title">
                <span className="brand-title-line">The Moras</span>
                <span className="brand-title-line">Cafe</span>
              </h1>
            </div>

            <div className="hero-tagline-wrap">
              <p className="hero-reference-tagline">Brewed with Character</p>
            </div>

            {/* Supporting Café Narrative Description */}
            <p className="hero-editorial-lead">
              Open-air coffee &amp; pure-veg hangout spot on Solapur Rd, Vijayapura.
            </p>

            {/* Primary CTA */}
            <div className="hero-editorial-actions">
              <Link to="/menu" className="btn-editorial-primary">
                Explore Our Menu <span className="btn-arrow" aria-hidden="true">→</span>
              </Link>
            </div>

            {/* Trust Strip */}
            <div className="hero-trust-strip">
              <div className="hero-trust-item">
                <svg className="trust-icon trust-icon-star" viewBox="0 0 24 24" fill="#D97706" width="15" height="15" aria-hidden="true">
                  <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                </svg>
                <span><strong>4.4</strong> (14 Google Reviews)</span>
              </div>
              <span className="hero-trust-divider" aria-hidden="true">|</span>
              <div className="hero-trust-item">
                <svg className="trust-icon trust-icon-leaf" viewBox="0 0 24 24" fill="#123F3D" width="15" height="15" aria-hidden="true">
                  <path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22l1-2.3A4.49 4.49 0 0 0 8 20C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z" />
                </svg>
                <span><strong>100%</strong> Pure Veg</span>
              </div>
              <span className="hero-trust-divider" aria-hidden="true">|</span>
              <div className="hero-trust-item">
                <svg className="trust-icon trust-icon-bean" viewBox="0 0 24 24" fill="#B06931" width="15" height="15" aria-hidden="true">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17.93c-2.83-.48-4.9-2.6-5.46-5.38 1.4.3 2.87-.14 3.89-1.16 1.43-1.43 1.63-3.6.61-5.26 2.58.74 4.5 2.92 4.96 5.67-1.39-.33-2.86.09-3.89 1.12-1.07 1.07-1.42 2.65-.96 4.08-.05.31-.1.62-.15.93z" />
                </svg>
                <span><strong>Espresso Machine</strong> Bar</span>
              </div>
              <span className="hero-trust-divider" aria-hidden="true">|</span>
              <div className="hero-trust-item">
                <svg className="trust-icon trust-icon-pin" viewBox="0 0 24 24" fill="#B06931" width="15" height="15" aria-hidden="true">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z" />
                </svg>
                <span>{CAFE_INFO.shortAddress}</span>
              </div>
            </div>
          </div>
        </div>
      </section>







      {/* CHAPTER 2: THE MORAS VIBE & CRAFT (EDITORIAL LAYERED COLLAGE) */}



      <section className="section-editorial craft-story-section">



        {/* Background Ambient Watermark Motif */}



        <div className="craft-watermark-bg" aria-hidden="true" />







        <div className="craft-grid">



          {/* Layered Collage Column */}



          <div className="craft-collage-wrap">



            {/* Base Ambient Frame */}



            <div className="craft-image-frame">



              <img 



                src="/ambiance.webp" 



                alt="The Moras Cafe cozy ambient interior in Vijayapura" 



                className="craft-image"



                loading="lazy"



              />

            </div>







            {/* Official Circular Stamp Seal removed */}






          </div>







          {/* Editorial Story Content */}



          <div className="craft-content">



            <h2 className="editorial-heading">



              Robusta Espresso &amp; Garden Tables on <em>Solapur Rd</em>



            </h2>



            <div className="editorial-divider" />



            <p className="editorial-body-text">



              Good coffee, pure-veg comfort food under ₹200, and an open-air garden where you can sit for hours with friends. Grab an iced hazelnut, pick a book off the shelf, or settle in for a game of chess.



            </p>







            <div className="craft-pillars-list">



              <div className="craft-pillar">



                <span className="craft-pillar-icon" aria-hidden="true">
                  <MenuLineIcon name="espresso-machine" size={18} />
                </span>



                <div>



                  <h3>Espresso &amp; Brews</h3>



                  <p>Fresh robusta shots, iced coffees, lattes, and matcha.</p>



                </div>



              </div>



              <div className="craft-pillar">



                <span className="craft-pillar-icon" aria-hidden="true">
                  <MenuLineIcon name="pizza" size={18} />
                </span>



                <div>



                  <h3>Pure-Veg Kitchen</h3>



                  <p>Stone-baked pizzas, double-decker sandwiches, and fries.</p>



                </div>



              </div>



              <div className="craft-pillar">



                <span className="craft-pillar-icon" aria-hidden="true">
                  <MenuLineIcon name="layers-addon" size={18} />
                </span>



                <div>



                  <h3>Chess, Jenga &amp; Books</h3>



                  <p>Board games, Uno, and paperbacks to pass the evening.</p>



                </div>



              </div>



            </div>







            <div className="craft-story-action">



              <Link to="/about" className="craft-story-link">



                Read Our Story &amp; Philosophy ↗



              </Link>



            </div>



          </div>



        </div>



      </section>







      {/* CHAPTER 4: HOUSE FAVORITES (PRINTED CAFE MENU STYLE) */}



      <section className="section-editorial signatures-section">



        <div className="editorial-header-center">



          <h2 className="editorial-heading">House <em>Favorites</em></h2>



          <div className="editorial-divider center" />



          <p className="editorial-lead-center">



            What Vijayapura orders most.



          </p>



        </div>







        <div className="signatures-grid">



          {favorites.slice(0, 4).map((dish) => (



            <div key={dish.name} className="signature-card">



              <div className={`signature-img-wrap ${dish.slotType === 'coffee-placeholder' ? 'signature-img-wrap--coffee' : ''}`}>



                <img 



                  src={dish.image} 



                  alt={dish.name} 



                  className="signature-img" 



                  loading="eager" 



                  decoding="async" 



                />



              </div>



              <div className="signature-details">



                <div className="signature-meta">



                  <h3 className="signature-name">{dish.name}</h3>



                  <span className="signature-price">₹{dish.price}</span>



                </div>



                <p className="signature-desc">{dish.desc}</p>



              </div>



            </div>



          ))}



        </div>







        <div className="signatures-cta-wrap">



          <Link to="/menu" className="btn-editorial-primary">



            Explore Complete Menu (50+ Items) →



          </Link>



        </div>



      </section>







      {/* CHAPTER 5: SIGNATURE CAFE ATMOSPHERE (WIDE PHOTOGRAPHIC FEATURE) */}



      <section className="atmosphere-section">



        {/* Organic Handcrafted Wave Divider - Top Transition from Signatures */}



        <div className="organic-divider-top" aria-hidden="true">



          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">



            <path d="M0,0 L1440,0 L1440,16 C1220,44 1040,8 800,32 C560,56 320,12 0,38 Z" fill="#FAF5EF" />



          </svg>



        </div>







        <div className="atmosphere-container">



          <h2 className="atmosphere-heading">



            Open-Air Garden <em>Seating</em>



          </h2>



          <p className="atmosphere-lead">



            Leafy shade by afternoon, warm pendant lights after sunset, and plenty of room for your group.



          </p>



          <div className="atmosphere-actions">



            <a 
              href="https://www.google.com/maps/dir/?api=1&destination=16.8637374,75.7159199&destination_place_id=ChIJJb8cUnFVxjsRmcC9k4FMA4w" 
              target="_blank" 
              rel="noreferrer" 
              className="btn-atmosphere-outline"
            >
              <MenuLineIcon name="external" size={16} />
              <span>Get Directions</span>
            </a>



          </div>



        </div>







        {/* Organic Handcrafted Wave Divider - Bottom Transition to Gallery */}



        <div className="organic-divider-bottom" aria-hidden="true">



          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">



            <path d="M0,60 L1440,60 L1440,36 C1200,12 1000,52 740,22 C480,-4 260,48 0,18 Z" fill="#FAF5EF" />



          </svg>



        </div>



      </section>







      {/* CHAPTER 6: EDITORIAL ASYMMETRICAL PHOTO GALLERY */}



      <section className="gallery-section">



        {/* Ambient Botanical Brand Watermark Motif - Centered to prevent clipping */}



        <div className="brand-watermark-light" style={{ right: -40, top: '50%', transform: 'translateY(-50%)', width: 420, height: 420 }} aria-hidden="true" />







        <div className="gallery-container">



          <div className="editorial-header-center">



            <h2 className="editorial-heading">Around <em>the Cafe</em></h2>



            <div className="editorial-divider center" />



            <p className="editorial-lead-center">



              From the mural patio to evening garden tables.



            </p>



          </div>







          <div className="gallery-mosaic-grid">



            <div className="gallery-mosaic-card">



              <img 



                src="/images/instagram/manju_duddagi.webp" 



                alt="Outdoor seating at The Moras Cafe next to the coffee and music mural"



                loading="eager"



                decoding="async"



              />



              <div className="gallery-card-badge">



                <strong>The Mural Patio</strong>



                <span>Afternoon coffee by the painted patio wall</span>



              </div>



            </div>



            <div className="gallery-mosaic-card">



              <img 



                src="/images/instagram/garden_night_seating.webp" 



                alt="Evening garden seating under pendant lights at The Moras Cafe"



                loading="eager"



                decoding="async"



              />



              <div className="gallery-card-badge">



                <strong>Night Garden Seating</strong>



                <span>Pendant lights, greenery &amp; cool evening air</span>



              </div>



            </div>



            <div className="gallery-mosaic-card">



              <img 



                src="/images/instagram/cafe_chess_board.webp" 



                alt="Wooden chess board and evening games at The Moras Cafe"



                loading="eager"



                decoding="async"



              />



              <div className="gallery-card-badge">



                <strong>Games &amp; Slow Evenings</strong>



                <span>Chess boards, Uno &amp; paperbacks</span>



              </div>



            </div>



            <div className="gallery-mosaic-card">



              <img 



                src="/images/home/pizza_mojitos_table.webp" 



                alt="Freshly baked pure vegetarian pizza at The Moras Cafe"



                loading="eager"



                decoding="async"



              />



              <div className="gallery-card-badge">



                <strong>Fresh Pure-Veg</strong>



                <span>Stone-baked pizzas &amp; comfort food</span>



              </div>



            </div>



          </div>







          <div className="gallery-cta-wrap">



            <Link to="/moments" className="gallery-explore-link">



              <MenuLineIcon name="camera" size={16} />
              <span>Explore More Guest Moments &amp; Instagram Stories →</span>



            </Link>



          </div>



        </div>



      </section>







      {/* CHAPTER 7: GUEST LOVE & COMMUNITY REVIEWS */}



      <section className="home-reviews-section">



        {/* Ambient Botanical Brand Watermark Motif - Centered to prevent clipping */}



        <div className="brand-watermark-light" style={{ right: -40, top: '50%', transform: 'translateY(-50%)', width: 420, height: 420 }} aria-hidden="true" />







        <div className="editorial-header-center" style={{ position: 'relative', zIndex: 1 }}>



          <h2 className="editorial-heading">From Our <em>Regulars</em></h2>



          <div className="editorial-divider center" />



          <p className="editorial-lead-center">



            Real reviews from Google.



          </p>



        </div>







        <div className="home-reviews-grid">



          {VERIFIED_HOME_REVIEWS.map((review, idx) => (



            <blockquote key={idx} className="home-review-card">



              <div className="home-review-stars" aria-label={`${review.rating} out of 5 stars`}>{'★'.repeat(review.rating)}</div>



              <p className="home-review-quote">"{review.text}"</p>



              <footer className="home-review-footer">



                <span className="home-review-name">{review.name}</span>



                <span className="home-review-date">{review.date}</span>



              </footer>



            </blockquote>



          ))}



        </div>







        <div className="home-reviews-cta-wrap" style={{ position: 'relative', zIndex: 1 }}>



          <Link to="/reviews" className="btn-editorial-primary">



            Explore All Guest Reviews →



          </Link>



        </div>



      </section>







      {/* DEDICATED BIRTHDAY TABLE CALLOUT */}
      <section className="birthday-callout-section" aria-label="Birthday Table Setups">
        <div className="birthday-callout-card">
          <div className="birthday-callout-media">
            <img
              src="/images/home/moras-events-backdrop.jpg"
              alt="The Moras Cafe Moments Worth Remembering backdrop and MORAS LIVE standee under evening lights"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="birthday-callout-copy">
            <span className="birthday-callout-kicker">Birthday Table Setups · ₹199</span>
            <h2 className="birthday-callout-title">Celebrating a birthday with your group?</h2>
            <p className="birthday-callout-desc">
              Reserve an illuminated Happy Birthday backdrop and decorated garden table setup on Solapur Rd for ₹199.
            </p>
            <button type="button" onClick={openReserve} className="btn-editorial-accent">
              <MenuLineIcon name="calendar" size={16} />
              <span>Host Birthday (₹199)</span>
            </button>
          </div>
        </div>
      </section>

      {/* CHAPTER 8: VISIT US & DIRECTIONS */}



      <section id="location" className="section-editorial visit-section">



        {/* Ambient Botanical Brand Watermark Motif */}



        <div className="brand-watermark-light visit-watermark" aria-hidden="true" />







        <div className="visit-grid">



          <div className="visit-content">



            <h2 className="editorial-heading">Visit <em>The Moras Cafe</em></h2>



            <div className="editorial-divider" />



            <p className="editorial-body-text">



              We are situated at {CAFE_INFO.streetSummary}. Ample parking, free high-speed Wi-Fi, and welcoming hospitality await you.



            </p>



            <div className="visit-info-list">



              <div className="visit-info-item">



                <span className="info-icon" aria-hidden="true">
                  <MenuLineIcon name="external" size={17} />
                </span>



                <div>
                  <strong>Location</strong>
                  <div><a href={CAFE_INFO.mapsPlaceUrl} target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>{CAFE_INFO.fullAddress}</a></div>
                </div>
              </div>

              <div className="visit-info-item">
                <span className="info-icon" aria-hidden="true">
                  <MenuLineIcon name="clock" size={17} />
                </span>
                <div>
                  <strong>Opening Hours</strong>
                  <div>Open Daily · 10:00 AM – 10:30 PM (All 7 Days)</div>
                </div>
              </div>

              <div className="visit-info-item">
                <span className="info-icon" aria-hidden="true">
                  <MenuLineIcon name="users-group" size={17} />
                </span>
                <div>
                  <strong>Phone / Reservations</strong>
                  <div><a href={CAFE_INFO.phoneHref}>{CAFE_INFO.phoneDisplay}</a></div>
                </div>
              </div>
            </div>

            <div style={{ marginTop: 24, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <a 
                href={CAFE_INFO.mapsDirectionsUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-editorial-primary"
              >
                Get Directions ↗
              </a>
            </div>

          </div>

          <div className="visit-map-frame">
            <iframe
              title="The Moras Cafe Location Map — Solapur Rd, Vijayapura"
              src={CAFE_INFO.mapsEmbedUrl}
              width="100%"
              height="100%"
              style={{ border: 0, width: '100%', height: '100%', minHeight: 360, display: 'block' }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <a
              href={CAFE_INFO.mapsPlaceUrl}
              target="_blank"
              rel="noreferrer"
              style={{
                position: 'absolute',
                left: 12,
                bottom: 12,
                zIndex: 2,
                background: 'rgba(250, 245, 239, 0.96)',
                color: '#0F3D3E',
                border: '1px solid rgba(15, 61, 62, 0.22)',
                borderRadius: 999,
                padding: '6px 12px',
                fontSize: '0.78rem',
                fontWeight: 700,
                textDecoration: 'none',
                boxShadow: '0 4px 12px rgba(15, 61, 62, 0.14)'
              }}
            >
              View on Google Maps ↗
            </a>
          </div>



        </div>



      </section>











    </div>



  );



}







export default Home;




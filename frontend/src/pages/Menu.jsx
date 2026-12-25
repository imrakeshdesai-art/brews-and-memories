import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { menuData, menuCategories } from '../data/menuData';
import { useToast } from '../components/ToastProvider';
import useSEO from '../hooks/useSEO';
import Breadcrumbs from '../components/Breadcrumbs';
import { CAFE_INFO } from '../config/cafeInfo';
import { MenuCardFallback, MenuLineIcon } from '../components/MenuIcons';

const BEVERAGE_CATEGORIES = [
  'Classic Hot',
  'Classic Cold',
  'Lattes',
  'Matcha (Special)',
  'Mojitos',
  'Milk Shakes',
  'Iced Tea',
  'Hot Tea',
  'Cold Beverages',
  'Beverages',
];

const QUICK_SEARCH_FAVORITES = [
  'Cold Coffee',
  'Tandoori Paneer Pizza',
  'Peri Peri Fries',
  'Chamomile Tea',
  'Paneer Tikka Roll',
];

function Menu({
  addToCart,
  activeTable,
  endTableSession,
  cart = [],
  updateCartQty,
  unavailableKeys = [],
  availabilityError = false,
  refreshAvailability,
  isUnavailable,
}) {
  const checkIsSoldOut = (item) => {
    if (!item || !item.name) return false;
    if (typeof isUnavailable === 'function') return isUnavailable(item.name);
    return (
      Array.isArray(unavailableKeys) &&
      unavailableKeys.includes(item.name.trim().toLowerCase())
    );
  };

  useSEO({
    title: 'Our Menu',
    description:
      'Explore The Moras Cafe menu on Solapur Rd, Vijayapura. Freshly brewed robusta coffee, specialty lattes, matcha, handcrafted pizzas, sandwiches, burgers, and pure-vegetarian favorites.',
  });

  const showToast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [menuItems, setMenuItems] = useState(menuData);
  const [selectedVariants, setSelectedVariants] = useState({});

  const getCartItem = (item) => {
    const selected = item.multi
      ? selectedVariants[item.name] || 'M'
      : item.tempVariant
      ? selectedVariants[item.name] || 'Hot'
      : '';
    const cartId = `${item.name}-${selected || 'default'}`;
    return cart ? cart.find((entry) => entry.id === cartId) : null;
  };

  const handleDecrease = (item) => {
    const cartItem = getCartItem(item);
    if (cartItem) {
      updateCartQty(cartItem.id, -1);
      showToast(`Removed 1 ${item.name} from cart`);
    }
  };

  const handleIncrease = (item) => {
    if (checkIsSoldOut(item)) {
      showToast(`"${item.name}" is sold out.`);
      return;
    }

    const cartItem = getCartItem(item);
    if (cartItem) {
      updateCartQty(cartItem.id, 1);
      showToast(`Added 1 ${item.name} to cart`);
    }
  };

  useEffect(() => {
    const category = searchParams.get('category');
    if (category && menuCategories.includes(category)) {
      setActiveCategory(category);
    }
  }, [searchParams]);

  useEffect(() => {
    if (window.trackEvent) window.trackEvent('menu_view');
  }, []);

  useEffect(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query && activeCategory === 'All') {
      setMenuItems(menuData);
      return;
    }

    const filtered = Object.fromEntries(
      Object.entries(menuData).map(([category, items]) => [
        category,
        items.filter(
          (item) =>
            item.name.toLowerCase().includes(query) ||
            item.desc.toLowerCase().includes(query)
        ),
      ])
    );

    if (activeCategory !== 'All') {
      setMenuItems({ [activeCategory]: filtered[activeCategory] || [] });
      return;
    }

    setMenuItems(filtered);
  }, [searchQuery, activeCategory]);

  const categoriesToRender = useMemo(() => {
    if (activeCategory === 'All') {
      return menuCategories;
    }
    return [activeCategory];
  }, [activeCategory]);

  const totalItemsCount = useMemo(() => {
    return categoriesToRender.reduce((sum, cat) => sum + (menuItems[cat]?.length || 0), 0);
  }, [categoriesToRender, menuItems]);

  const atmosphereVibe = useMemo(() => {
    const now = new Date();
    const utcHours = now.getUTCHours();
    const istHours = (utcHours + 5 + Math.floor((now.getUTCMinutes() + 30) / 60)) % 24;
    if (istHours >= 10 && istHours < 12) {
      return { dot: '#10b981', text: 'Morning Brews & Fresh Espresso' };
    }
    if (istHours >= 12 && istHours < 17) {
      return { dot: '#10b981', text: 'Afternoon Bites & Chilled Brews' };
    }
    if (istHours >= 17 && istHours < 22) {
      return { dot: '#f59e0b', text: 'Evening Terrace Lights & Warm Pizzas' };
    }
    if (istHours >= 22 && istHours < 23) {
      return { dot: '#f59e0b', text: 'Last Orders Until 10:30 PM' };
    }
    return { dot: '#94a3b8', text: 'Kitchen Reopens at 10:00 AM' };
  }, []);

  const handleSelectCategory = (category) => {
    setActiveCategory(category);
    setSearchQuery('');
    setSearchParams(category === 'All' ? {} : { category });
  };

  const handleAdd = (item) => {
    if (checkIsSoldOut(item)) {
      showToast(`"${item.name}" is currently sold out.`);
      return;
    }

    const selected = item.multi
      ? selectedVariants[item.name] || 'M'
      : item.tempVariant
      ? selectedVariants[item.name] || 'Hot'
      : '';

    const variantPrice = item.multi
      ? item[`price${selected}`]
      : item.tempVariant
      ? selected === 'Cold'
        ? item.priceCold
        : item.priceHot
      : item.price;

    addToCart({
      name: item.name,
      price: variantPrice,
      emoji: item.emoji,
      desc: item.desc,
      variant: item.multi || item.tempVariant ? selected : '',
    });

    showToast(`${item.name}${selected ? ` (${selected})` : ''} added to cart`);

    if (window.trackEvent) {
      window.trackEvent('quick_add', { item_name: item.name, price: variantPrice });
    }
  };

  const getDisplayPrice = (item) => {
    if (item.multi) {
      const selected = selectedVariants[item.name] || 'M';
      return item[`price${selected}`];
    }
    if (item.tempVariant) {
      const selected = selectedVariants[item.name] || 'Hot';
      return selected === 'Cold' ? item.priceCold : item.priceHot;
    }
    return item.price;
  };

  return (
    <section className="section menu-page-section" id="menu">
      <div className="menu-page-shell">
        <div className="menu-breadcrumbs-wrap">
          <Breadcrumbs items={[{ label: 'Home', path: '/' }, { label: 'Menu' }]} />
        </div>

        {/* Ambient Botanical Brand Watermark Motif */}
        <div className="brand-watermark-light menu-watermark-top" aria-hidden="true" />

        <div className="section-header menu-page-header">
          <span className="section-label">Our Menu</span>
          <h1 className="section-title">
            100% Pure-Veg Kitchen <em>&amp; Espresso Bar</em>
          </h1>
          <div className="section-divider" />
          <div className="menu-live-status-pill">
            <span
              className="menu-status-dot"
              style={{ background: atmosphereVibe.dot }}
              aria-hidden="true"
            />
            <span>{atmosphereVibe.text}</span>
          </div>
          <p className="menu-location-caption">
            100% Pure Vegetarian · {CAFE_INFO.shortAddress} · Open Daily 10:00 AM – 10:30 PM
          </p>
        </div>

        {/* Active Table vs Slim Browse-Only Notice */}
        {activeTable ? (
          <div className="table-banner menu-session-banner">
            <div className="menu-banner-lead">
              <span className="menu-banner-icon-wrap menu-banner-icon-wrap--active">
                <MenuLineIcon name="check" size={18} />
              </span>
              <div>
                <strong className="menu-banner-title">Ordering from {activeTable}</strong>
                <small className="menu-banner-sub">
                  Your table session is active. Orders are freshly prepared and brought directly
                  to your table.
                </small>
              </div>
            </div>
            {endTableSession && (
              <button type="button" onClick={endTableSession} className="menu-exit-session-btn">
                Exit Session
              </button>
            )}
          </div>
        ) : (
          <div className="table-banner-info menu-browse-banner" style={{ padding: '9px 16px', marginBottom: 14 }}>
            <span className="menu-banner-icon-wrap" aria-hidden="true">
              <MenuLineIcon name="qr-table" size={16} />
            </span>
            <small className="menu-banner-sub" style={{ margin: 0 }}>
              <strong>Browse-Only Mode</strong> · Scan the QR code on your table to place an order.
            </small>
          </div>
        )}

        {availabilityError && (
          <div
            role="status"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
              padding: '9px 14px',
              marginBottom: 14,
              borderRadius: 'var(--radius-sm, 8px)',
              border: '1px solid rgba(176, 105, 49, 0.35)',
              background: 'rgba(251, 191, 36, 0.12)',
              color: 'var(--text-body, #2C1810)',
              fontSize: 'var(--fs-sm, 0.875rem)',
            }}
          >
            <span>Live item availability could not be verified right now — some items may be sold out.</span>
            {typeof refreshAvailability === 'function' && (
              <button
                type="button"
                onClick={refreshAvailability}
                style={{
                  background: 'transparent',
                  border: '1px solid currentColor',
                  borderRadius: 'var(--radius-sm, 8px)',
                  padding: '3px 10px',
                  fontSize: 'var(--fs-xs, 0.75rem)',
                  fontWeight: 700,
                  color: 'inherit',
                  cursor: 'pointer',
                }}
              >
                Retry
              </button>
            )}
          </div>
        )}

        {/* Search & PDF Menu Actions */}
        <div className="menu-controls">
          <div className="menu-search">
            <span className="menu-search-icon">
              <MenuLineIcon name="search" size={17} />
            </span>
            <input
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                if (activeCategory !== 'All') {
                  setActiveCategory('All');
                }
              }}
              placeholder="Search coffees, pizzas, snacks…"
              aria-label="Search menu items"
            />
          </div>

          <div className="menu-actions-row">
            <a
              href="/menu.pdf"
              download="The-Moras-Cafe-Menu.pdf"
              className="btn-primary menu-download-btn"
            >
              <MenuLineIcon name="download" size={16} />
              <span>Download Menu (PDF)</span>
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-secondary menu-print-btn"
              title="Print page"
            >
              <MenuLineIcon name="printer" size={16} />
              <span>Print</span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="cat-filters" role="tablist" aria-label="Menu categories">
          <button
            className={`filter-btn ${activeCategory === 'All' ? 'active' : ''}`}
            type="button"
            onClick={() => handleSelectCategory('All')}
          >
            All
          </button>
          {menuCategories.map((category) => (
            <button
              key={category}
              className={`filter-btn ${activeCategory === category ? 'active' : ''}`}
              type="button"
              onClick={() => handleSelectCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Category Product Grids */}
        {categoriesToRender.map((category) => {
          const items = menuItems[category] || [];
          if (!items.length) return null;
          const isBeverageCategory = BEVERAGE_CATEGORIES.includes(category);

          const isEspressoCategory =
            category === 'Classic Hot' || category === 'Classic Cold' || category === 'Lattes';

          return (
            <div key={category} className="menu-category">
              <div className="menu-category-title">
                <span>
                  {category}
                  {isEspressoCategory && (
                    <small
                      style={{
                        display: 'block',
                        fontSize: 'var(--fs-xs, 0.75rem)',
                        fontWeight: 500,
                        color: 'var(--text-muted, #5A4638)',
                        marginTop: 2,
                      }}
                    >
                      Freshly pulled robusta espresso shots &amp; specialty brews crafted to order
                    </small>
                  )}
                </span>
                <span className="menu-category-count">{items.length} items</span>
              </div>
              <div className="menu-grid">
                {items.map((item) => {
                  const isSoldOut = checkIsSoldOut(item);
                  const cartItem = activeTable ? getCartItem(item) : null;
                  const qty = cartItem ? cartItem.qty : 0;

                  return (
                    <article
                      key={item.name}
                      className={`menu-card ${isSoldOut ? 'menu-card-sold-out' : ''}`}
                    >
                      <div className="menu-card-media">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            loading="lazy"
                            decoding="async"
                            className={`menu-card-img-el ${
                              isBeverageCategory ? 'cold-bev-img' : 'food-item-img'
                            }`}
                          />
                        ) : (
                          <MenuCardFallback category={category} item={item} />
                        )}

                        {isSoldOut ? (
                          <span className="menu-card-badge sold-out-badge">Sold Out</span>
                        ) : item.badge ? (
                          <span className="menu-card-badge">
                            <MenuLineIcon name="star" size={11} />
                            <span>{item.badge}</span>
                          </span>
                        ) : null}

                        <div className="menu-veg-badge" title="100% Pure Vegetarian" />
                      </div>

                      <div className="menu-card-body">
                        <div className="menu-card-header-row">
                          <h3 className="menu-item-name">{item.name}</h3>
                          <span className="menu-price">₹{getDisplayPrice(item)}</span>
                        </div>

                        <p className="menu-item-desc">{item.desc}</p>

                        {item.multi ? (
                          <div className="price-variants menu-variant-group">
                            <label htmlFor={`size-${item.name}`}>Size</label>
                            <select
                              id={`size-${item.name}`}
                              value={selectedVariants[item.name] || 'M'}
                              onChange={(event) =>
                                setSelectedVariants((current) => ({
                                  ...current,
                                  [item.name]: event.target.value,
                                }))
                              }
                            >
                              {item.priceS != null && <option value="S">Small — ₹{item.priceS}</option>}
                              <option value="M">Medium — ₹{item.priceM}</option>
                              <option value="L">Large — ₹{item.priceL}</option>
                            </select>
                          </div>
                        ) : item.tempVariant ? (
                          <div className="price-variants menu-variant-group">
                            <label htmlFor={`temp-${item.name}`}>Option</label>
                            <select
                              id={`temp-${item.name}`}
                              value={selectedVariants[item.name] || 'Hot'}
                              onChange={(event) =>
                                setSelectedVariants((current) => ({
                                  ...current,
                                  [item.name]: event.target.value,
                                }))
                              }
                            >
                              <option value="Hot">Hot — ₹{item.priceHot}</option>
                              <option value="Cold">Iced / Cold — ₹{item.priceCold}</option>
                            </select>
                          </div>
                        ) : null}

                        <div className="menu-card-foot">
                          {activeTable ? (
                            qty > 0 ? (
                              <>
                                <span className="menu-foot-label">In Cart</span>
                                <div className="menu-qty-stepper">
                                  <button
                                    type="button"
                                    onClick={() => handleDecrease(item)}
                                    aria-label={`Decrease ${item.name} quantity`}
                                    className="menu-qty-btn"
                                  >
                                    -
                                  </button>
                                  <span className="menu-qty-value">{qty}</span>
                                  <button
                                    type="button"
                                    onClick={() => handleIncrease(item)}
                                    aria-label={`Increase ${item.name} quantity`}
                                    className="menu-qty-btn"
                                  >
                                    +
                                  </button>
                                </div>
                              </>
                            ) : isSoldOut ? (
                              <button
                                className="btn-add btn-sold-out"
                                type="button"
                                disabled
                                aria-label={`${item.name} is sold out`}
                              >
                                Sold Out
                              </button>
                            ) : (
                              <>
                                <span className="menu-foot-label">Add to order</span>
                                <button
                                  className="btn-add"
                                  type="button"
                                  onClick={() => handleAdd(item)}
                                  aria-label={`Add ${item.name} to cart`}
                                >
                                  +
                                </button>
                              </>
                            )
                          ) : (
                            <span className="menu-pure-veg-label">
                              <span className="menu-veg-mark" aria-hidden="true">
                                <span className="menu-veg-mark-dot" />
                              </span>
                              <span>Pure Veg</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          );
        })}

        {totalItemsCount === 0 && (
          <div className="menu-empty-state">
            <div className="menu-empty-icon-wrap" aria-hidden="true">
              <MenuLineIcon name="search" size={26} />
            </div>
            <h3 className="menu-empty-title">No Dishes Found</h3>
            <p className="menu-empty-copy">
              {searchQuery ? (
                <>
                  We couldn&rsquo;t find anything matching &ldquo;
                  <strong>{searchQuery}</strong>&rdquo;. Try searching for coffee, pizza, or tap a
                  popular selection below:
                </>
              ) : (
                <>No items are available in this category right now.</>
              )}
            </p>

            <div className="menu-empty-chips">
              {QUICK_SEARCH_FAVORITES.map((fav) => (
                <button
                  key={fav}
                  type="button"
                  onClick={() => {
                    setSearchQuery(fav);
                    setActiveCategory('All');
                  }}
                  className="menu-empty-chip"
                >
                  {fav}
                </button>
              ))}
            </div>

            {searchQuery && (
              <button
                type="button"
                className="btn-secondary menu-empty-reset-btn"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('All');
                }}
              >
                Clear Search &amp; View All
              </button>
            )}
          </div>
        )}

        {/* Freshness & Hospitality Promise */}
        <div className="menu-bottom-wrapper">
          <div className="promise-section">
            <div className="section-header" style={{ marginBottom: 18 }}>
              <span className="section-label">Our Values</span>
              <h2 className="section-title" style={{ fontSize: '1.85rem' }}>
                The Moras Cafe <em>Promise</em>
              </h2>
              <div className="section-divider" style={{ margin: '12px auto' }} />
            </div>

            <div className="promise-grid">
              <div className="promise-card">
                <span className="promise-icon-badge" aria-hidden="true">
                  <MenuLineIcon name="flame-fresh" size={22} />
                </span>
                <div className="promise-title">Prepared Fresh After Order</div>
                <div className="promise-desc">
                  Every dish is cooked fresh from scratch upon ordering. No pre-cooked noodles or
                  stale bases.
                </div>
              </div>

              <div className="promise-card">
                <span className="promise-icon-badge" aria-hidden="true">
                  <MenuLineIcon name="matcha-leaf" size={22} />
                </span>
                <div className="promise-title">Jain Preparation Available</div>
                <div className="promise-desc">
                  Need it without onion and garlic? Let our team know and we will prepare it custom
                  Jain-style.
                </div>
              </div>

              <div className="promise-card">
                <span className="promise-icon-badge" aria-hidden="true">
                  <MenuLineIcon name="layers-addon" size={22} />
                </span>
                <div className="promise-title">Extra Cheese &amp; Add-ons</div>
                <div className="promise-desc">
                  Want it extra loaded or spicy? Tell our servers to customize cheese or peri-peri
                  seasoning levels.
                </div>
              </div>

              <div className="promise-card">
                <span className="promise-icon-badge" aria-hidden="true">
                  <MenuLineIcon name="users-group" size={22} />
                </span>
                <div className="promise-title">Student Friendly Pricing</div>
                <div className="promise-desc">
                  We offer freshly prepared, pocket-friendly cafe meals welcoming student groups and
                  families alike.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Menu;

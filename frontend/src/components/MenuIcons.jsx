/**
 * Unified 1.75px hairline SVG icon system for The Moras Cafe menu UI & fallbacks.
 */
export function MenuLineIcon({ name, size = 18, className = '' }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.75',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
    className,
    style: { flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' },
  };

  switch (name) {
    case 'search':
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
      );
    case 'download':
      return (
        <svg {...common}>
          <path d="M12 3v12" />
          <path d="M7.5 10.5L12 15l4.5-4.5" />
          <path d="M4 17.5v2a1.5 1.5 0 0 0 1.5 1.5h13a1.5 1.5 0 0 0 1.5-1.5v-2" />
        </svg>
      );
    case 'printer':
      return (
        <svg {...common}>
          <path d="M6 9V4h12v5" />
          <rect x="3" y="9" width="18" height="8" rx="2" />
          <path d="M6 15h12v5H6z" />
        </svg>
      );
    case 'qr-table':
      return (
        <svg {...common}>
          <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
          <path d="M10.5 18h3" />
          <rect x="9" y="6" width="2.5" height="2.5" />
          <rect x="12.5" y="9.5" width="2.5" height="2.5" />
        </svg>
      );
    case 'espresso-machine':
      return (
        <svg {...common}>
          <path d="M17 10h2a2.5 2.5 0 0 1 0 5h-2" />
          <path d="M4 10h13v5.5A4.5 4.5 0 0 1 12.5 20h-4A4.5 4.5 0 0 1 4 15.5V10z" />
          <path d="M8 6.5c0-1 .8-1.5.8-2.5" />
          <path d="M12 6.5c0-1 .8-1.5.8-2.5" />
          <path d="M3.5 20h15" />
        </svg>
      );
    case 'iced-glass':
      return (
        <svg {...common}>
          <path d="M7 7h10l-1.2 13a1.5 1.5 0 0 1-1.5 1.3H9.7A1.5 1.5 0 0 1 8.2 20L7 7z" />
          <path d="M14.5 2.5L12 11" />
          <path d="M7.8 11.5h8.4" />
        </svg>
      );
    case 'matcha-leaf':
      return (
        <svg {...common}>
          <path d="M19 4C11.5 4.5 6.5 9.5 6 17c7.5-.5 12.5-5.5 13-13z" />
          <path d="M5 20c2.5-3.5 6-7 10.5-10.5" />
        </svg>
      );
    case 'citrus':
      return (
        <svg {...common}>
          <circle cx="12" cy="13" r="7" />
          <path d="M12 6v14M5 13h14M7.2 8.2l9.6 9.6M16.8 8.2l-9.6 9.6" />
        </svg>
      );
    case 'shake':
      return (
        <svg {...common}>
          <path d="M8 9h8l-1 11.5a1.2 1.2 0 0 1-1.2 1H10.2a1.2 1.2 0 0 1-1.2-1L8 9z" />
          <path d="M7 9a5 5 0 0 1 10 0" />
          <path d="M14.5 2.5L13 8.5" />
        </svg>
      );
    case 'pizza':
      return (
        <svg {...common}>
          <path d="M12 3L3.5 19.5a18 18 0 0 0 17 0L12 3z" />
          <circle cx="11.5" cy="12" r="1" fill="currentColor" stroke="none" />
          <circle cx="14" cy="15.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="9" cy="15.8" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'dumpling':
      return (
        <svg {...common}>
          <path d="M4 15.5a8 8 0 0 1 16 0c0 2.2-1.8 3.5-8 3.5s-8-1.3-8-3.5z" />
          <path d="M9.5 8.5L12 11l2.5-2.5" />
          <path d="M12 7v4" />
        </svg>
      );
    case 'combo':
      return (
        <svg {...common}>
          <circle cx="9.5" cy="13.5" r="5.5" />
          <circle cx="9.5" cy="13.5" r="2.5" />
          <path d="M17.5 6h3.5l-.6 10.5a1 1 0 0 1-1 .9h-1.3a1 1 0 0 1-1-.9L17.5 6z" />
          <path d="M19.5 3v3" />
        </svg>
      );
    case 'flame-fresh':
      return (
        <svg {...common}>
          <path d="M12 3c2.5 3 5 5.6 5 9.2a5 5 0 1 1-10 0c0-2 .9-3.9 2.2-5.4 0 1.4.8 2.2 1.8 2.5-.3-2 .2-4.2 1-6.3z" />
        </svg>
      );
    case 'layers-addon':
      return (
        <svg {...common}>
          <path d="M12 4l8 4-8 4-8-4 8-4z" />
          <path d="M4 12l8 4 8-4" />
          <path d="M4 16l8 4 8-4" />
        </svg>
      );
    case 'users-group':
      return (
        <svg {...common}>
          <circle cx="9.5" cy="8.5" r="3" />
          <path d="M4 19a5.5 5.5 0 0 1 11 0" />
          <circle cx="16.5" cy="9.5" r="2.3" />
          <path d="M17.5 14.2A4.5 4.5 0 0 1 20.5 19" />
        </svg>
      );
    case 'star':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className={className}
          style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }}
        >
          <path d="M12 2.8l2.5 5.1 5.6.8-4 4 .9 5.5-5-2.6-5 2.6.9-5.5-4-4 5.6-.8L12 2.8z" />
        </svg>
      );
    case 'check':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M8.5 12.2l2.3 2.3 4.7-4.8" />
        </svg>
      );
    case 'camera':
      return (
        <svg {...common}>
          <path d="M4 8.5A2 2 0 0 1 6 6.5h2.2l1.4-2h4.8l1.4 2H18a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-9z" />
          <circle cx="12" cy="13" r="3.5" />
        </svg>
      );
    case 'external':
      return (
        <svg {...common}>
          <path d="M14 5h5v5" />
          <path d="M10 14L19 5" />
          <path d="M19 14v4a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 18V6.5A1.5 1.5 0 0 1 6.5 5H11" />
        </svg>
      );
    case 'cart':
      return (
        <svg {...common}>
          <circle cx="9" cy="19.5" r="1.4" />
          <circle cx="17.5" cy="19.5" r="1.4" />
          <path d="M2.5 4h2.8l2.1 10.2a1.4 1.4 0 0 0 1.4 1.1h8.6a1.4 1.4 0 0 0 1.4-1.1L20.5 7H6" />
        </svg>
      );
    case 'arrow-right':
      return (
        <svg {...common}>
          <path d="M5 12h14" />
          <path d="M13 6l6 6-6 6" />
        </svg>
      );
    case 'close':
      return (
        <svg {...common}>
          <path d="M6 6l12 12" />
          <path d="M18 6L6 18" />
        </svg>
      );
    case 'calendar':
      return (
        <svg {...common}>
          <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
          <path d="M8 3v4M16 3v4M3.5 9.5h17" />
        </svg>
      );
    case 'clock':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3.2 2" />
        </svg>
      );
    case 'mic':
      return (
        <svg {...common}>
          <rect x="9" y="3" width="6" height="10" rx="3" />
          <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0" />
          <path d="M12 18v3M8.5 21h7" />
        </svg>
      );
    case 'ticket':
      return (
        <svg {...common}>
          <path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5V14a2 2 0 0 0 0-4V7.5z" />
          <path d="M10 9.5v5" strokeDasharray="2 2" />
        </svg>
      );
    case 'image':
      return (
        <svg {...common}>
          <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
          <circle cx="8.5" cy="9.5" r="1.5" />
          <path d="M5 17l4.5-4.5 3.5 3.5 2.5-2.5L19 17" />
        </svg>
      );
    case 'video':
      return (
        <svg {...common}>
          <rect x="3" y="6" width="13" height="12" rx="2" />
          <path d="M16 10l5-3v10l-5-3z" />
        </svg>
      );
    case 'play':
      return (
        <svg {...common}>
          <polygon points="7,5 19,12 7,19" fill="currentColor" stroke="none" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
        </svg>
      );
  }
}

const FALLBACK_CONFIG = {
  'Classic Hot': {
    family: 'espresso',
    icon: 'espresso-machine',
    eyebrow: 'ROASTED ROBUSTA',
    note: 'Freshly pulled espresso bar',
  },
  'Classic Cold': {
    family: 'espresso',
    icon: 'iced-glass',
    eyebrow: 'CHILLED ESPRESSO',
    note: 'Brewed over crystal ice',
  },
  'Lattes': {
    family: 'espresso',
    icon: 'espresso-machine',
    eyebrow: 'LATTE BAR',
    note: 'Available hot or iced',
  },
  'Matcha (Special)': {
    family: 'botanical',
    icon: 'matcha-leaf',
    eyebrow: 'MATCHA SPECIAL',
    note: 'Whisked stone-ground matcha',
  },
  'Hot Tea': {
    family: 'botanical',
    icon: 'matcha-leaf',
    eyebrow: 'STEEPED INFUSION',
    note: 'Whole-leaf herbal brew',
  },
  'Iced Tea': {
    family: 'botanical',
    icon: 'iced-glass',
    eyebrow: 'CHILLED TEA',
    note: 'Steeped cold over ice',
  },
  'Mojitos': {
    family: 'citrus',
    icon: 'citrus',
    eyebrow: 'COOLERS & MOJITOS',
    note: 'Sparkling garden refreshment',
  },
  'Milk Shakes': {
    family: 'espresso',
    icon: 'shake',
    eyebrow: 'CREAMERY SHAKE',
    note: 'Blended thick to order',
  },
  'Pizza': {
    family: 'savory',
    icon: 'pizza',
    eyebrow: 'FRESHLY BAKED',
    note: 'Medium · Large',
  },
  'Momos': {
    family: 'savory',
    icon: 'dumpling',
    eyebrow: 'CRISPY FRIED',
    note: 'Served hot with dipping sauce',
  },
  'Combos': {
    family: 'savory',
    icon: 'combo',
    eyebrow: 'CURATED COMBO',
    note: 'Value cafe pairing',
  },
  'Ice Cream Scoops': {
    family: 'citrus',
    icon: 'shake',
    eyebrow: 'CHILLED SCOOPS',
    note: 'Served fresh per scoop',
  },
};

/**
 * Editorial hospitality visual card shown inside .menu-card-media when no real photo exists.
 */
export function MenuCardFallback({ category, item }) {
  const cfg = FALLBACK_CONFIG[category] || {
    family: 'espresso',
    icon: 'espresso-machine',
    eyebrow: 'THE MORAS CAFE',
    note: category,
  };

  let subline = cfg.note;
  if (item?.tempVariant) {
    subline = `Hot ₹${item.priceHot} · Iced ₹${item.priceCold}`;
  } else if (item?.multi) {
    subline =
      item.priceS != null
        ? `S ₹${item.priceS} · M ₹${item.priceM} · L ₹${item.priceL}`
        : `M ₹${item.priceM} · L ₹${item.priceL}`;
  }

  return (
    <div className={`menu-card-fallback menu-card-fallback--${cfg.family}`} aria-hidden="true">
      <div className="menu-fallback-frame">
        <span className="menu-fallback-eyebrow">{cfg.eyebrow}</span>
        <span className="menu-fallback-medallion">
          <MenuLineIcon name={cfg.icon} size={22} />
        </span>
        <span className="menu-fallback-note">{subline}</span>
      </div>
    </div>
  );
}

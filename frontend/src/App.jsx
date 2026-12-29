import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useLocation, Link } from 'react-router-dom';
import NavBar from './components/NavBar';
import CartDrawer from './components/CartDrawer';
import MobileCartBar from './components/MobileCartBar';
import CheckoutModal from './components/CheckoutModal';
import ToastProvider from './components/ToastProvider';
import ErrorBoundary from './components/ErrorBoundary';
import { CAFE_INFO } from './config/cafeInfo';
import { loadCart, saveCart } from './services/cart';
import './index.css';

const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Menu = lazy(() => import('./pages/Menu'));
const Reviews = lazy(() => import('./pages/Reviews'));
const Admin = lazy(() => import('./pages/Admin'));
const Reserve = lazy(() => import('./pages/Reserve'));
const TableOrder = lazy(() => import('./pages/TableOrder'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));
const PrintQR = lazy(() => import('./pages/PrintQR'));
const Moments = lazy(() => import('./pages/Moments'));
const Wallpapers = lazy(() => import('./pages/Wallpapers'));
const ReviewRedirect = lazy(() => import('./pages/ReviewRedirect'));
const PrintReviewQR = lazy(() => import('./pages/PrintReviewQR'));
const TrackOrder = lazy(() => import('./pages/TrackOrder'));
const MorasLive = lazy(() => import('./pages/MorasLive'));
const NotFound = lazy(() => import('./pages/NotFound'));

import Footer from './components/Footer';
import ReservationModal from './components/ReservationModal';
import useMenuAvailability from './hooks/useMenuAvailability';

const defaultCart = [];

function App() {
  const [cart, setCart] = useState(defaultCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isReserveOpen, setIsReserveOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState('counter');
  const [activeTable, setActiveTable] = useState(null);
  const [tableSessionExpiry, setTableSessionExpiry] = useState(null);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'light';
  });
  const location = useLocation();
  const { unavailableKeys, unavailableItems, availabilityError, refreshAvailability, isUnavailable } = useMenuAvailability();

  // Deep link support: auto-open birthday booking modal if URL contains ?reserve=true or ?birthday=true
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('reserve') === 'true' || params.get('reserve') === '1' || params.get('birthday') === 'true') {
      setIsReserveOpen(true);
    }
  }, [location.search]);

  useEffect(() => {
    document.body.className = theme === 'dark' ? 'theme-dark' : 'theme-light';
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  useEffect(() => {
    const storedCart = loadCart();
    setCart(storedCart);
  }, []);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  // Load and validate table session on mount
  useEffect(() => {
    const storedTable = localStorage.getItem('activeTable');
    const storedExpiry = localStorage.getItem('tableSessionExpiry');
    
    if (storedTable && storedExpiry) {
      if (Date.now() < Number(storedExpiry)) {
        setActiveTable(storedTable);
        setTableSessionExpiry(Number(storedExpiry));
      } else {
        handleClearSession();
      }
    }
  }, []);

  // Validate session on route change
  useEffect(() => {
    const storedExpiry = localStorage.getItem('tableSessionExpiry');
    if (storedExpiry && Date.now() > Number(storedExpiry)) {
      handleClearSession();
    }
  }, [location.pathname]);

  useEffect(() => {
    if (location.hash) {
      setTimeout(() => {
        const id = location.hash.replace('#', '');
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location.pathname, location.hash]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart]
  );

  const addToCart = (item) => {
    // Prevent adding to cart if session is expired
    if (tableSessionExpiry && Date.now() > tableSessionExpiry) {
      handleClearSession();
      alert('Your table ordering session has expired. Please scan the QR code on your table again to continue ordering.');
      return;
    }
    // Prevent adding sold out items
    if (isUnavailable(item.name)) {
      alert(`Sorry, "${item.name}" is currently sold out and unavailable.`);
      return;
    }
    setCart((current) => {
      const existing = current.find((entry) => entry.name === item.name && entry.variant === item.variant);
      if (existing) {
        return current.map((entry) =>
          entry.name === item.name && entry.variant === item.variant
            ? { ...entry, qty: entry.qty + 1 }
            : entry
        );
      }
      return [...current, { ...item, qty: 1, id: `${item.name}-${item.variant || 'default'}` }];
    });
  };

  const updateCartQty = (id, qty) => {
    if (tableSessionExpiry && Date.now() > tableSessionExpiry) {
      handleClearSession();
      alert('Your table ordering session has expired. Please scan the QR code on your table again to continue ordering.');
      return;
    }
    if (qty > 0) {
      const targetItem = cart.find((item) => item.id === id);
      if (targetItem && isUnavailable(targetItem.name)) {
        alert(`Sorry, "${targetItem.name}" is currently sold out and cannot be increased.`);
        return;
      }
    }
    setCart((current) =>
      current
        .map((item) => (item.id === id ? { ...item, qty: Math.max(0, item.qty + qty) } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromCart = (id) => {
    setCart((current) => current.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setCart([]);
  };

  const handleCheckoutOpen = () => {
    if (tableSessionExpiry && Date.now() > tableSessionExpiry) {
      handleClearSession();
      alert('Your table ordering session has expired. Please scan the QR code on your table again to continue ordering.');
      return;
    }
    if (cart.length === 0) {
      setIsCartOpen(true);
      return;
    }
    setIsCheckoutOpen(true);
  };

  const handleCheckoutClose = () => {
    setIsCheckoutOpen(false);
  };

  const endTableSession = () => {
    const confirmed = window.confirm(
      'Are you sure you want to end your table session? You will need to scan the QR code on your table again to place orders.'
    );
    if (confirmed) {
      handleClearSession();
    }
  };

  const handleClearSession = () => {
    localStorage.removeItem('activeTable');
    localStorage.removeItem('tableSessionExpiry');
    localStorage.removeItem('tableSessionToken');
    setActiveTable(null);
    setTableSessionExpiry(null);
    setCart([]);
    setIsCartOpen(false);
    setIsCheckoutOpen(false);
  };

  const handleSessionStart = (tableId, token) => {
    // Clear old cart and checkout states immediately to prevent bleeding data
    setCart([]);
    setIsCartOpen(false);
    setIsCheckoutOpen(false);
    
    setActiveTable(tableId);
    const expiry = Date.now() + 20 * 60 * 1000; // 20 minutes
    setTableSessionExpiry(expiry);
    
    localStorage.setItem('activeTable', tableId);
    localStorage.setItem('tableSessionExpiry', String(expiry));
    if (token) {
      localStorage.setItem('tableSessionToken', token);
    }
  };

  const handleOpenReserve = useCallback(() => {
    setIsReserveOpen(true);
    if (window.trackEvent) window.trackEvent('reserve_open');
  }, []);

  const pageProps = {
    cart,
    addToCart,
    cartTotal,
    cartCount,
    updateCartQty,
    removeFromCart,
    openCart: () => setIsCartOpen(true),
    closeCart: () => setIsCartOpen(false),
    openCheckout: handleCheckoutOpen,
    closeCheckout: handleCheckoutClose,
    selectedPayment,
    setSelectedPayment,
    clearCart,
    openReserve: handleOpenReserve,
    activeTable,
    tableSessionExpiry,
    endTableSession,
    onClearSession: handleClearSession,
    unavailableKeys,
    unavailableItems,
    availabilityError,
    refreshAvailability,
    isUnavailable,
  };

  const isPrintPage = 
    location.pathname.startsWith('/admin/print-qr') || 
    location.pathname.includes('print-review-qr') ||
    location.pathname === '/rate' ||
    location.pathname === '/review';

  const isCartContext = location.pathname === '/menu' || Boolean(activeTable);
  const showCartUi = !isPrintPage && cartCount > 0 && isCartContext;
  const [showMobileQuickBar, setShowMobileQuickBar] = useState(false);

  useEffect(() => {
    const threshold = location.pathname === '/' ? 420 : 180;
    const onScroll = () => {
      setShowMobileQuickBar(window.scrollY > threshold);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  return (
    <ToastProvider>
      <div className="app-shell">
        {!isPrintPage && (
          <NavBar 
            cartCount={cartCount} 
            onCartClick={() => setIsCartOpen(true)} 
            activeTable={activeTable} 
            onReserveClick={handleOpenReserve}
            theme={theme}
            toggleTheme={toggleTheme}
          />
        )}
        <main className={`page-shell ${showCartUi ? 'has-floating-cart' : ''}`}>
          <ErrorBoundary resetKey={location.pathname}>
            <Suspense fallback={<div className="page-loader">Loading page…</div>}>
              <div key={location.pathname} className="page-fade-in">
                <Routes location={location}>
                  <Route path="/" element={<Home {...pageProps} />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/menu" element={<Menu {...pageProps} />} />
                  <Route path="/reviews" element={<Reviews />} />
                  <Route path="/reserve" element={<Reserve />} />
                  <Route path="/order" element={<TableOrder />} />
                  <Route path="/order/:tableId" element={<TableOrder onSessionStart={handleSessionStart} />} />
                  <Route path="/admin" element={<Admin />} />
                  <Route path="/admin/print-qr/:tableNum" element={<PrintQR />} />
                  <Route path="/admin/print-review-qr" element={<PrintReviewQR />} />
                  <Route path="/print-review-qr" element={<PrintReviewQR />} />
                  <Route path="/rate" element={<ReviewRedirect />} />
                  <Route path="/review" element={<ReviewRedirect />} />
                  <Route path="/privacy" element={<Privacy />} />
                  <Route path="/terms" element={<Terms />} />
                  <Route path="/moments" element={<Moments />} />
                  <Route path="/wallpapers" element={<Wallpapers />} />
                  <Route path="/track/:orderId" element={<TrackOrder />} />
                  <Route path="/moras-live" element={<MorasLive />} />
                  <Route path="/moras-live/register" element={<Navigate to="/moras-live" replace />} />
                  <Route path="/moras-live/passes" element={<Navigate to="/moras-live" replace />} />
                  <Route path="/moras-live/pass/:passId" element={<Navigate to="/moras-live" replace />} />
                  <Route path="/moras-live/pass" element={<Navigate to="/moras-live" replace />} />
                  <Route path="/moras-live/*" element={<Navigate to="/moras-live" replace />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </div>
            </Suspense>
          </ErrorBoundary>
        </main>
        {!isPrintPage && <Footer onReserveClick={() => setIsReserveOpen(true)} />}
        {!isPrintPage && !showCartUi && !isCartOpen && showMobileQuickBar && (
          <nav className="mobile-sticky-quickbar" aria-label="Quick actions">
            <a
              href={CAFE_INFO.mapsDirectionsUrl}
              target="_blank"
              rel="noreferrer"
              className="mobile-quickbar-item"
            >
              Directions
            </a>
            <span className="mobile-quickbar-sep" aria-hidden="true" />
            <Link to="/menu" className="mobile-quickbar-item mobile-quickbar-item--menu">
              Menu
            </Link>
            <span className="mobile-quickbar-sep" aria-hidden="true" />
            <a href={CAFE_INFO.phoneHref} className="mobile-quickbar-item">
              Call
            </a>
          </nav>
        )}
        {showCartUi && (
          <MobileCartBar
            cartCount={cartCount}
            cartTotal={cartTotal}
            onOpenCart={() => setIsCartOpen(true)}
          />
        )}
        {showCartUi && (
          <CartDrawer
            open={isCartOpen}
            cart={cart}
            total={cartTotal}
            onClose={() => setIsCartOpen(false)}
            onUpdateQty={updateCartQty}
            onRemove={removeFromCart}
            onCheckout={handleCheckoutOpen}
            activeTable={activeTable}
            unavailableKeys={unavailableKeys}
            isUnavailable={isUnavailable}
          />
        )}
        <CheckoutModal
          open={isCheckoutOpen}
          cart={cart}
          total={cartTotal}
          payment={selectedPayment}
          setPayment={setSelectedPayment}
          onClose={handleCheckoutClose}
          onClearCart={clearCart}
          activeTable={activeTable}
          tableSessionExpiry={tableSessionExpiry}
          onClearSession={handleClearSession}
          unavailableKeys={unavailableKeys}
          isUnavailable={isUnavailable}
          onRefreshAvailability={refreshAvailability}
          onAddToCart={addToCart}
        />
        <ReservationModal
          open={isReserveOpen}
          onClose={() => setIsReserveOpen(false)}
        />
      </div>
    </ToastProvider>
  );
}

export default App;

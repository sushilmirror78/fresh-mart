import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  ShoppingBag,
  ShoppingCart,
  Menu,
  X,
  Phone,
  MapPin,
  PackageSearch,
  Home,
  Store,
  Grid,
  Info,
  MessageCircle,
  ShieldCheck,
  Heart,
  User,
  ChevronDown,
  Tag,
} from 'lucide-react';
import SearchBar from './SearchBar';
import { useCart } from '../../hooks/useCart';
import { useWishlist } from '../../context/WishlistContext';
import { useStore } from '../../context/StoreContext';
import { formatPrice } from '../../utils/formatPrice';
import { buildGeneralWhatsAppUrl } from '../../utils/whatsapp';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/shop', label: 'Shop', icon: Store },
  { to: '/categories', label: 'Categories', icon: Grid },
  { to: '/my-orders', label: 'My Orders', icon: PackageSearch },
  { to: '/about', label: 'About Us', icon: Info },
  { to: '/contact', label: 'Contact', icon: MessageCircle },
];

const Header = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { itemCount, subtotal } = useCart();
  const { wishlistCount } = useWishlist();
  const {
    settings,
    selectedLocation,
    account,
    setIsCartOpen,
    setIsWishlistOpen,
    setIsLocationModalOpen,
    setIsAccountModalOpen,
  } = useStore();

  const whatsappUrl = buildGeneralWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.brandName || 'Fresh Mart'}! I have a query about my grocery order.`
  );

  return (
    <>
      {/* 1. Announcement Bar with Offers */}
      <div className="announcement-bar no-print">
        <div className="container announcement-inner">
          <div className="announcement-text">
            <span className="announcement-offer-pill">
              <Tag size={12} /> Offer
            </span>
            <span>
              {settings.announcementText ||
                'Free express delivery on orders above ₹499  •  Use code FRESH10 for 10% OFF'}
            </span>
          </div>
          <div className="announcement-meta">
            <a href={`tel:${settings.phone}`}>
              <Phone size={13} />
              {settings.phone}
            </a>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={13} />
              WhatsApp Order
            </a>
          </div>
        </div>
      </div>

      {/* 2 & 3. Main Navbar with Logo, Location, Search, Account, Wishlist, Cart */}
      <header className="site-header no-print">
        <div className="container">
          <div className="header-main">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button
                type="button"
                className="icon-btn mobile-menu-btn"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open navigation menu"
              >
                <Menu size={20} />
              </button>

              <Link to="/" className="brand-logo">
                <div className="brand-logo-mark">
                  <ShoppingBag size={22} />
                </div>
                <div className="brand-logo-text">
                  <span className="brand-logo-title">
                    Fresh <span>Mart</span>
                  </span>
                  <span className="brand-logo-sub">{settings.storeName}</span>
                </div>
              </Link>

              <button
                type="button"
                className="header-location-btn"
                onClick={() => setIsLocationModalOpen(true)}
                aria-label="Change delivery location"
              >
                <MapPin size={17} color="var(--color-primary)" style={{ flexShrink: 0 }} />
                <div className="header-location-meta">
                  <span className="header-location-eta">
                    Delivery {selectedLocation?.eta || '25 mins'}
                  </span>
                  <span className="header-location-city">
                    {selectedLocation?.label || 'Ratlam 457001'}
                  </span>
                </div>
                <ChevronDown size={14} color="var(--color-text-muted)" style={{ flexShrink: 0 }} />
              </button>
            </div>

            <div className="header-search">
              <SearchBar />
            </div>

            <div className="header-actions" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                className="header-action-pill"
                onClick={() => setIsAccountModalOpen(true)}
                aria-label="Account"
              >
                <User size={17} />
                <span className="hide-sm">
                  {account?.signedIn ? account.name.split(' ')[0] : 'Account'}
                </span>
              </button>

              <button
                type="button"
                className="header-action-pill"
                onClick={() => setIsWishlistOpen(true)}
                aria-label={`Open wishlist (${wishlistCount} items)`}
              >
                <Heart size={17} color={wishlistCount > 0 ? '#dc2626' : 'currentColor'} />
                {wishlistCount > 0 && (
                  <span className="header-badge-dot">{wishlistCount}</span>
                )}
              </button>

              <button
                type="button"
                className="header-cart-btn"
                onClick={() => setIsCartOpen(true)}
                aria-label={`Open shopping cart (${itemCount} items)`}
              >
                <ShoppingCart size={18} />
                <span className="cart-label">
                  {itemCount > 0 ? formatPrice(subtotal) : 'Cart'}
                </span>
                <span key={itemCount} className="cart-badge-count cart-badge-pop">
                  {itemCount}
                </span>
              </button>
            </div>
          </div>

          <div className="mobile-search-strip">
            <SearchBar />
          </div>
        </div>

        <nav className="header-nav-bar" aria-label="Primary navigation">
          <div className="container">
            <div className="nav-links">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/admin/login"
                className="nav-link"
                style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 5 }}
              >
                <ShieldCheck size={14} />
                Admin
              </Link>
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="mobile-drawer-overlay" onClick={() => setDrawerOpen(false)}>
          <div className="mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <Link to="/" className="brand-logo" onClick={() => setDrawerOpen(false)}>
                <div className="brand-logo-mark">
                  <ShoppingBag size={20} />
                </div>
                <div className="brand-logo-text">
                  <span className="brand-logo-title">
                    Fresh <span>Mart</span>
                  </span>
                  <span className="brand-logo-sub">{settings.storeName}</span>
                </div>
              </Link>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                setIsLocationModalOpen(true);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 12px',
                borderRadius: 12,
                background: 'var(--color-primary-light)',
                color: 'var(--color-secondary)',
                fontSize: 13,
                fontWeight: 600,
                marginBottom: 12,
                width: '100%',
                textAlign: 'left',
              }}
            >
              <MapPin size={16} color="var(--color-primary)" />
              <span style={{ flex: 1 }}>{selectedLocation?.label || 'Ratlam 457001'}</span>
              <ChevronDown size={14} />
            </button>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setDrawerOpen(false)}
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                    style={{ display: 'flex', alignItems: 'center', gap: 10 }}
                  >
                    <Icon size={17} />
                    {item.label}
                  </NavLink>
                );
              })}
              <button
                type="button"
                className="nav-link"
                onClick={() => {
                  setDrawerOpen(false);
                  setIsAccountModalOpen(true);
                }}
                style={{ display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left' }}
              >
                <User size={17} />
                {account?.signedIn ? `Account (${account.name})` : 'Sign In / Account'}
              </button>
              <Link
                to="/admin/login"
                onClick={() => setDrawerOpen(false)}
                className="nav-link"
                style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8, borderTop: '1px solid var(--color-border)', paddingTop: 12 }}
              >
                <ShieldCheck size={17} />
                Admin Panel
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;

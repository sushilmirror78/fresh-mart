import { Link } from 'react-router-dom';
import { ShoppingBag, MapPin, Phone, MessageCircle, Clock, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { buildGeneralWhatsAppUrl } from '../../utils/whatsapp';

const Footer = () => {
  const { settings } = useStore();
  const whatsappUrl = buildGeneralWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.storeName}! I want to inquire about groceries on Fresh Mart.`
  );

  return (
    <footer className="site-footer no-print">
      <div className="container">
        <div className="footer-grid">
          {/* Column 1: Brand */}
          <div className="footer-col">
            <div className="brand-logo" style={{ marginBottom: 14 }}>
              <div
                className="brand-logo-mark"
                style={{ background: '#fff', color: 'var(--color-primary)' }}
              >
                <ShoppingBag size={22} />
              </div>
              <div className="brand-logo-text">
                <span className="brand-logo-title" style={{ color: '#fff' }}>
                  Fresh <span style={{ color: '#fcd34d' }}>Mart</span>
                </span>
                <span className="brand-logo-sub" style={{ color: '#bbf7d0' }}>
                  {settings.storeName}
                </span>
              </div>
            </div>
            <p style={{ fontSize: 14, color: '#d1fae5', lineHeight: 1.65, marginBottom: 14 }}>
              {settings.tagline} Your trusted neighborhood grocery destination in Ratlam for
              biscuits, snacks, chocolates, namkeen, papad, and daily essentials.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#fde68a' }}>
              <Clock size={15} />
              <span>{settings.openingHours}</span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="footer-col">
            <h4>Quick Links</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/shop">Shop</Link></li>
              <li><Link to="/categories">Categories</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>

          {/* Column 3: Customer Support */}
          <div className="footer-col">
            <h4>Customer Support</h4>
            <ul className="footer-links">
              <li><Link to="/my-orders">My Orders & Tracking</Link></li>
              <li><Link to="/terms-conditions#shipping">Shipping Information</Link></li>
              <li><Link to="/terms-conditions#returns">Return Policy</Link></li>
              <li><Link to="/privacy-policy">Privacy Policy</Link></li>
              <li><Link to="/terms-conditions">Terms & Conditions</Link></li>
            </ul>
          </div>

          {/* Column 4: Contact Info */}
          <div className="footer-col">
            <h4>Contact Information</h4>
            <div className="footer-contact-item">
              <MapPin size={17} style={{ flexShrink: 0, marginTop: 2, color: '#fcd34d' }} />
              <div>
                <strong style={{ color: '#fff', display: 'block' }}>{settings.storeName}</strong>
                <span>{settings.address}</span>
                <br />
                <span>PIN: {settings.pinCode}</span>
              </div>
            </div>
            <div className="footer-contact-item">
              <Phone size={16} style={{ flexShrink: 0, marginTop: 3, color: '#fcd34d' }} />
              <a href={`tel:${settings.phone}`} style={{ color: '#d1fae5' }}>
                Phone: {settings.phone}
              </a>
            </div>
            <div className="footer-contact-item">
              <MessageCircle size={16} style={{ flexShrink: 0, marginTop: 3, color: '#25d366' }} />
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#bbf7d0' }}
              >
                WhatsApp: {settings.whatsappNumber}
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div>
            © {new Date().getFullYear()} {settings.brandName} — {settings.storeName}. All Rights
            Reserved.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span>Designed for Fresh Mart</span>
            <Link
              to="/admin/login"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                color: '#fde68a',
              }}
            >
              <ShieldCheck size={13} />
              Admin Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

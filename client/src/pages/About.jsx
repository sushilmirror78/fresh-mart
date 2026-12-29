import { Link } from 'react-router-dom';
import { ChevronRight, Store, ShieldCheck, HeartHandshake, MapPin, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';

const About = () => {
  const { settings } = useStore();
  const whatsappUrl = buildGeneralWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.storeName}! I'd like to know more about Fresh Mart.`
  );

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={14} />
            <span>About Us</span>
          </div>
          <h1>About {settings.brandName}</h1>
          <p>{settings.tagline}</p>
        </div>
      </div>

      <div className="container">
        <div className="prose-card">
          <h2>{settings.storeName} — Your Trusted Neighborhood Store</h2>
          <p>
            <strong>{settings.brandName}</strong> is the online storefront of{' '}
            <strong>{settings.storeName}</strong>, proudly serving families across{' '}
            <strong>{settings.address} (PIN: {settings.pinCode})</strong>.
          </p>
          <p>
            Whether you need crisp biscuits for morning tea, chips and Kurkure for evening
            munching, chocolates and toffee for celebrations, authentic Ratlami namkeen & bhujia,
            traditional papad, or quick instant noodles like Maggi — we bring everyday essentials
            closer to you with transparent ordering and personal WhatsApp confirmation.
          </p>

          <div className="form-grid-3" style={{ margin: '28px 0', gap: 16 }}>
            <div className="feature-card">
              <div className="feature-icon"><Store size={22} /></div>
              <h3>Direct Kirana Store</h3>
              <p>Managed directly by {settings.storeName} with no middlemen.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"><ShieldCheck size={22} /></div>
              <h3>Honest Pricing</h3>
              <p>Clear MRP and store selling prices — never hidden charges.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"><HeartHandshake size={22} /></div>
              <h3>Personal Service</h3>
              <p>Direct WhatsApp support and easy Cash on Delivery.</p>
            </div>
          </div>

          <h2>Visit or Reach Us</h2>
          <div className="store-info-item" style={{ marginBottom: 16 }}>
            <MapPin size={20} color="var(--color-primary)" />
            <div>
              <strong>{settings.storeName}</strong>
              <span>{settings.address} • PIN: {settings.pinCode}</span>
              <br />
              <span>Phone / WhatsApp: {settings.phone} • {settings.openingHours}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 24 }}>
            <Link to="/shop" className="btn btn-primary">
              Browse Products
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
            >
              <MessageCircle size={17} />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;

import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Clock, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { resolveAssetUrl } from '../../utils/formatPrice';

const HeroBanner = () => {
  const { settings, selectedLocation } = useStore();
  const banner = settings.heroBanner || {};
  const heroImg = banner.image
    ? resolveAssetUrl(banner.image)
    : '/images/banners/hero-banner.jpg';

  return (
    <section className="hero-section">
      <div className="container">
        <div className="hero-card">
          <div className="hero-content">
            <div className="hero-pill hero-stagger-1">
              <Sparkles size={14} />
              <span>
                Farm-Fresh Groceries • Express Delivery ({selectedLocation?.eta || '25 mins'})
              </span>
            </div>

            <h1 className="hero-title hero-stagger-2">
              Fresh Groceries, <span>Delivered to Your Door</span>
            </h1>

            <p className="hero-desc hero-stagger-3">
              {banner.subtitle ||
                'Hand-picked fruits, crisp vegetables, artisan namkeen, biscuits, and everyday pantry staples from your trusted neighborhood store.'}
            </p>

            <div className="hero-actions hero-stagger-4">
              <Link to={banner.ctaLink || '/shop'} className="btn btn-accent btn-lg">
                {banner.ctaText || 'Shop Fresh Now'}
                <ArrowRight size={18} />
              </Link>
              <a href="#special-deals" className="btn btn-outline btn-lg" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}>
                Explore Deals
              </a>
            </div>

            <div className="hero-stats hero-stagger-5">
              <div className="hero-stat">
                <strong>20–30 min</strong>
                <span>Express Delivery</span>
              </div>
              <div className="hero-stat">
                <strong>100% Fresh</strong>
                <span>Morning Harvest</span>
              </div>
              <div className="hero-stat">
                <strong>Up to 28% Off</strong>
                <span>Daily Value Deals</span>
              </div>
            </div>
          </div>

          <div className="hero-media hero-media-enter">
            <img
              src={heroImg}
              alt="Fresh Mart grocery essentials, fresh fruits, vegetables, snacks and biscuits"
            />
            <div className="hero-floating-badge">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    background: 'var(--color-primary-light)',
                    color: 'var(--color-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <ShieldCheck size={19} />
                </div>
                <div>
                  <strong style={{ fontSize: 13.5, display: 'block' }}>Quality Guaranteed</strong>
                  <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                    Free delivery above ₹{settings.freeDeliveryThreshold || 499}
                  </span>
                </div>
              </div>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: 12,
                  fontWeight: 700,
                  color: 'var(--color-primary)',
                  background: 'var(--color-primary-light)',
                  padding: '4px 10px',
                  borderRadius: 999,
                }}
              >
                <Clock size={12} /> Open Now
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;

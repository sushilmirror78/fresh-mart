import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Tag, Copy, Check, ArrowRight, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

const PROMO_DEALS = [
  {
    id: 'deal-1',
    variant: 'promo-card--green',
    eyebrow: 'First Order & Basket Saver',
    title: 'Flat 10% OFF on Everyday Groceries',
    description: 'Valid on fresh fruits, vegetables, snacks & pantry staples on orders above ₹199.',
    code: 'FRESH10',
    ctaTo: '/shop',
    ctaLabel: 'Shop Groceries',
  },
  {
    id: 'deal-2',
    variant: 'promo-card--cream',
    eyebrow: 'Weekend Family Bundle',
    title: 'Save ₹50 Instantly on ₹299+ Orders',
    description: 'Stock up on Ratlami sev, biscuits, chocolates & instant meals with express doorstep delivery.',
    code: 'WELCOME50',
    ctaTo: '/shop?sort=best_selling',
    ctaLabel: 'Explore Best Sellers',
  },
];

const Offers = () => {
  const [copiedCode, setCopiedCode] = useState('');

  const handleCopy = (code) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopiedCode(code);
    toast.success(`Coupon code ${code} copied! Apply it in your cart.`);
    setTimeout(() => setCopiedCode(''), 2400);
  };

  return (
    <section className="section" id="special-deals">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">
              <Sparkles size={14} /> Special Discounts
            </span>
            <h2 className="section-title">Exclusive Deals & Promo Codes</h2>
            <p className="section-subtitle">
              Copy a code below and apply it in your cart drawer for instant savings.
            </p>
          </div>
        </div>

        <div className="promo-grid">
          {PROMO_DEALS.map((deal) => (
            <div key={deal.id} className={`promo-card ${deal.variant}`}>
              <div>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: 'var(--color-secondary)',
                    marginBottom: 8,
                  }}
                >
                  <Tag size={14} /> {deal.eyebrow}
                </span>
                <h3 style={{ fontSize: 24, marginBottom: 8, color: 'var(--color-text)' }}>
                  {deal.title}
                </h3>
                <p style={{ fontSize: 14.5, color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                  {deal.description}
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <button
                  type="button"
                  className="coupon-copy-chip"
                  onClick={() => handleCopy(deal.code)}
                  aria-label={`Copy coupon code ${deal.code}`}
                >
                  <span>{deal.code}</span>
                  {copiedCode === deal.code ? <Check size={15} /> : <Copy size={15} />}
                </button>

                <Link to={deal.ctaTo} className="btn btn-primary btn-sm">
                  {deal.ctaLabel} <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Offers;

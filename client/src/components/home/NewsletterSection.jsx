import { useState } from 'react';
import { Mail, CheckCircle2, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const NEWSLETTER_KEY = 'fresh_mart_newsletter_email';

const NewsletterSection = () => {
  const [email, setEmail] = useState('');
  const [subscribedEmail, setSubscribedEmail] = useState(() => {
    try {
      return localStorage.getItem(NEWSLETTER_KEY) || '';
    } catch {
      return '';
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast.error('Please enter a valid email address.');
      return;
    }
    try {
      localStorage.setItem(NEWSLETTER_KEY, trimmed);
    } catch {
      // ignore
    }
    setSubscribedEmail(trimmed);
    setEmail('');
    toast.success('Subscribed! Use code FRESH10 for 10% off your next order.');
  };

  return (
    <section className="section" style={{ paddingTop: 12 }}>
      <div className="container">
        <div className="newsletter-box">
          <div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: 'rgba(255,255,255,0.16)',
                padding: '5px 12px',
                borderRadius: 999,
                fontSize: 12.5,
                fontWeight: 600,
                marginBottom: 14,
              }}
            >
              <Mail size={14} /> Weekly Freshness Dispatch
            </span>
            <h2 style={{ fontSize: 'clamp(24px, 3vw, 32px)', color: '#fff', marginBottom: 10 }}>
              Get 10% Off & Weekly Harvest Deals
            </h2>
            <p style={{ color: '#d1fae5', fontSize: 15, lineHeight: 1.6, maxWidth: 460 }}>
              Subscribe for seasonal fruit arrivals, weekend combo offers, and member-only promo codes delivered straight to your inbox.
            </p>
          </div>

          <div>
            {subscribedEmail ? (
              <div
                style={{
                  background: 'rgba(255,255,255,0.14)',
                  border: '1px solid rgba(255,255,255,0.28)',
                  borderRadius: 16,
                  padding: '18px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <CheckCircle2 size={24} color="#fde68a" style={{ flexShrink: 0 }} />
                <div>
                  <strong style={{ display: 'block', fontSize: 15 }}>
                    You’re subscribed ({subscribedEmail})
                  </strong>
                  <span style={{ fontSize: 13, color: '#d1fae5' }}>
                    Use code <strong>FRESH10</strong> at checkout for 10% off.
                  </span>
                </div>
              </div>
            ) : (
              <form className="newsletter-form" onSubmit={handleSubmit}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address..."
                  aria-label="Email address for newsletter"
                  required
                />
                <button type="submit" className="btn btn-accent">
                  Subscribe <ArrowRight size={16} />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default NewsletterSection;

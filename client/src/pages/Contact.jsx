import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, MapPin, Phone, MessageCircle, Clock, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { useStore } from '../context/StoreContext';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';
import { isValidPhone } from '../utils/validators';

const Contact = () => {
  const { settings } = useStore();
  const [form, setForm] = useState({ name: '', phone: '', message: '' });
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Please enter your name.';
    if (!isValidPhone(form.phone)) nextErrors.phone = 'Enter a valid 10-digit mobile number.';
    if (!form.message.trim() || form.message.trim().length < 5) {
      nextErrors.message = 'Please enter your message or inquiry.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const text = `Hello ${settings.storeName} (${settings.brandName}),\nName: ${form.name.trim()}\nPhone: ${form.phone.trim()}\nMessage: ${form.message.trim()}`;
    const url = buildGeneralWhatsAppUrl(settings.whatsappNumber, text);
    window.open(url, '_blank', 'noopener,noreferrer');
    toast.success('Opening WhatsApp with your message...');
  };

  return (
    <div style={{ paddingBottom: 60 }}>
      <div className="page-header">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={14} />
            <span>Contact Us</span>
          </div>
          <h1>Contact {settings.brandName}</h1>
          <p>Reach {settings.storeName} directly for orders, inquiries, or bulk requests.</p>
        </div>
      </div>

      <div className="container">
        <div className="form-grid-2" style={{ gap: 28, alignItems: 'start' }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h2 style={{ fontSize: 22 }}>Store Information</h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 14.5 }}>
              Have a question about stock, pricing, or delivery in Ratlam? Call or message us on
              WhatsApp — we respond directly from our store counter.
            </p>

            <div className="store-info-item">
              <MapPin size={20} color="var(--color-primary)" />
              <div>
                <strong>{settings.storeName}</strong>
                <span>{settings.address}</span>
                <br />
                <span>PIN Code: {settings.pinCode}</span>
              </div>
            </div>

            <div className="store-info-item">
              <Phone size={20} color="var(--color-primary)" />
              <div>
                <strong>Phone Number</strong>
                <a href={`tel:${settings.phone}`} style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                  {settings.phone}
                </a>
              </div>
            </div>

            <div className="store-info-item">
              <MessageCircle size={20} color="#16a34a" />
              <div>
                <strong>WhatsApp Number</strong>
                <a
                  href={buildGeneralWhatsAppUrl(settings.whatsappNumber, `Hello ${settings.storeName}!`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#15803d', fontWeight: 600 }}
                >
                  {settings.whatsappNumber}
                </a>
              </div>
            </div>

            <div className="store-info-item">
              <Clock size={20} color="var(--color-primary)" />
              <div>
                <strong>Opening Hours</strong>
                <span>{settings.openingHours}</span>
              </div>
            </div>
          </div>

          <form className="card" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h2 style={{ fontSize: 22 }}>Send a WhatsApp Inquiry</h2>
            <p style={{ fontSize: 13.5, color: 'var(--color-text-muted)' }}>
              Submitting this form opens WhatsApp with your pre-filled message to{' '}
              <strong>{settings.whatsappNumber}</strong>.
            </p>

            <div className="form-group">
              <label className="form-label">
                Your Name <span className="req">*</span>
              </label>
              <input
                type="text"
                className={`form-control ${errors.name ? 'has-error' : ''}`}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Enter your full name"
              />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">
                Mobile Number <span className="req">*</span>
              </label>
              <input
                type="tel"
                className={`form-control ${errors.phone ? 'has-error' : ''}`}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="10-digit mobile number"
              />
              {errors.phone && <span className="form-error">{errors.phone}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">
                Message / Product Inquiry <span className="req">*</span>
              </label>
              <textarea
                className={`form-control ${errors.message ? 'has-error' : ''}`}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell us what groceries or items you need..."
              />
              {errors.message && <span className="form-error">{errors.message}</span>}
            </div>

            <button type="submit" className="btn btn-whatsapp btn-lg">
              <Send size={17} />
              Send Message on WhatsApp
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Contact;

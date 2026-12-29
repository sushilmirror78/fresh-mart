import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const TermsConditions = () => {
  const { settings } = useStore();

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={14} />
            <span>Terms & Conditions</span>
          </div>
          <h1>Terms & Conditions</h1>
          <p>Store policies for ordering from {settings.brandName} ({settings.storeName}).</p>
        </div>
      </div>

      <div className="container">
        <div className="prose-card">
          <h2>1. Orders & Pricing</h2>
          <p>
            All product prices, discounts, coupons, and stock availability are validated by the
            backend server at the time of checkout. Sample items marked as Demo Data do not carry
            active store pricing until configured by the store administrator.
          </p>

          <h2>2. Payment Methods</h2>
          <p>
            We accept <strong>Cash on Delivery (COD)</strong>. If UPI is enabled by the store,
            payment is arranged directly with {settings.storeName} after order confirmation — no
            automated online payment gateway is charged on this website.
          </p>

          <h2 id="shipping">3. Shipping & Delivery Information</h2>
          <p>
            Local deliveries are fulfilled directly by {settings.storeName} in and around{' '}
            {settings.city}, {settings.state} (PIN: {settings.pinCode}). Delivery timelines and
            applicable charges (if any) are shown clearly during checkout before you confirm.
          </p>

          <h2 id="returns">4. Returns & Cancellations</h2>
          <p>
            Please inspect items at the time of delivery. For damaged, expired, or incorrect items,
            contact us immediately on phone or WhatsApp at <strong>{settings.phone}</strong>.
            Orders can be cancelled before dispatch by contacting the store directly.
          </p>

          <h2>5. WhatsApp Confirmation</h2>
          <p>
            Your order is saved in our database before the WhatsApp confirmation link is presented.
            Clicking &ldquo;Confirm Order on WhatsApp&rdquo; opens WhatsApp with a pre-filled
            summary for you to review and send — messages are never sent automatically without your
            action.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TermsConditions;

import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const PrivacyPolicy = () => {
  const { settings } = useStore();

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={14} />
            <span>Privacy Policy</span>
          </div>
          <h1>Privacy Policy</h1>
          <p>How {settings.brandName} ({settings.storeName}) handles your information.</p>
        </div>
      </div>

      <div className="container">
        <div className="prose-card">
          <h2>1. Information We Collect</h2>
          <p>
            When you place an order through {settings.brandName} ({settings.storeName}), we collect
            only the details needed to prepare and deliver your order: your name, mobile number,
            alternate number (optional), delivery address, PIN code, and delivery instructions.
          </p>

          <h2>2. How We Use Your Information</h2>
          <ul>
            <li>To process, verify, and fulfill your grocery orders.</li>
            <li>To let you track your order status securely using your Order ID and mobile number.</li>
            <li>To share your pre-filled order summary with our store via WhatsApp when you choose to confirm there.</li>
            <li>To maintain accurate order history and customer support records.</li>
          </ul>

          <h2>3. Cart Storage</h2>
          <p>
            Your shopping cart and applied coupon preview are stored locally in your browser
            (localStorage) so your items persist across page refreshes.
          </p>

          <h2>4. Data Sharing & Security</h2>
          <p>
            We do not sell or rent customer contact details to third parties. Administrative APIs
            are protected with secure authentication, password hashing, and access controls.
          </p>

          <h2>5. Contact Us</h2>
          <p>
            For any questions regarding your order data, contact {settings.storeName},{' '}
            {settings.address} (PIN: {settings.pinCode}) at <strong>{settings.phone}</strong>.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;

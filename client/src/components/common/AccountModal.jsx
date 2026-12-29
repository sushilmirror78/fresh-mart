import { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, User, LogOut, PackageSearch, Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import { useStore } from '../../context/StoreContext';

const AccountModal = () => {
  const {
    isAccountModalOpen,
    setIsAccountModalOpen,
    account,
    setAccount,
    setIsWishlistOpen,
  } = useStore();

  const [name, setName] = useState(account.name || '');
  const [phone, setPhone] = useState(account.phone || '');
  const [email, setEmail] = useState(account.email || '');

  if (!isAccountModalOpen) return null;

  const handleSignIn = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Please enter your name.');
      return;
    }
    if (phone.trim() && !/^\d{10}$/.test(phone.trim())) {
      toast.error('Please enter a valid 10-digit mobile number.');
      return;
    }
    setAccount({
      signedIn: true,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
    });
    toast.success(`Welcome to Fresh Mart, ${name.trim()}!`);
    setIsAccountModalOpen(false);
  };

  const handleSignOut = () => {
    setAccount({ signedIn: false, name: '', phone: '', email: '' });
    setName('');
    setPhone('');
    setEmail('');
    toast.success('Signed out');
    setIsAccountModalOpen(false);
  };

  return (
    <div
      className="modal-overlay"
      onClick={() => setIsAccountModalOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Customer Account"
    >
      <div className="modal-content" style={{ maxWidth: 430 }} onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="icon-btn modal-close"
          onClick={() => setIsAccountModalOpen(false)}
          aria-label="Close account modal"
        >
          <X size={20} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'var(--color-primary-light)',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <User size={22} />
          </div>
          <div>
            <h3 style={{ fontSize: 19, margin: 0 }}>
              {account.signedIn ? `Hi, ${account.name}` : 'Your Fresh Mart Account'}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--color-text-muted)', margin: 0 }}>
              {account.signedIn
                ? account.phone || account.email || 'Signed in customer'
                : 'Save your details for faster checkout & order tracking'}
            </p>
          </div>
        </div>

        {account.signedIn ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Link
              to="/my-orders"
              className="btn btn-outline"
              onClick={() => setIsAccountModalOpen(false)}
              style={{ justifyContent: 'flex-start' }}
            >
              <PackageSearch size={17} /> My Orders & Tracking
            </Link>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setIsAccountModalOpen(false);
                setIsWishlistOpen(true);
              }}
              style={{ justifyContent: 'flex-start' }}
            >
              <Heart size={17} /> Saved Wishlist
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={handleSignOut}
              style={{ justifyContent: 'flex-start', color: 'var(--color-danger)', marginTop: 6 }}
            >
              <LogOut size={17} /> Sign Out
            </button>
          </div>
        ) : (
          <form onSubmit={handleSignIn} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Full Name *
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g., Aarav Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Mobile Number
              </label>
              <input
                type="tel"
                className="form-control"
                placeholder="10-digit mobile number"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
              />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Email (optional)
              </label>
              <input
                type="email"
                className="form-control"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ marginTop: 6 }}>
              Continue to Fresh Mart
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default AccountModal;

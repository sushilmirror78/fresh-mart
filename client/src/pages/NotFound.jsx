import { Link } from 'react-router-dom';
import { Home, ShoppingBag } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="container" style={{ padding: '80px 20px' }}>
      <div className="state-box" style={{ maxWidth: 560, margin: '0 auto' }}>
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 64,
            fontWeight: 800,
            color: 'var(--color-primary)',
            lineHeight: 1,
          }}
        >
          404
        </div>
        <h2>Page Not Found</h2>
        <p style={{ color: 'var(--color-text-muted)' }}>
          The page you are looking for doesn’t exist or may have been moved.
        </p>
        <div style={{ display: 'flex', gap: 12, marginTop: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link to="/" className="btn btn-primary">
            <Home size={16} /> Back to Home
          </Link>
          <Link to="/shop" className="btn btn-outline">
            <ShoppingBag size={16} /> Browse Shop
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;

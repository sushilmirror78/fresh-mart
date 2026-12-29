export const Loader = ({ text = 'Loading...', fullScreen = false }) => {
  return (
    <div
      className="loader-overlay"
      style={fullScreen ? { minHeight: '70vh' } : undefined}
      role="status"
      aria-live="polite"
    >
      <div
        className="spinner"
        style={{
          width: 34,
          height: 34,
          borderColor: 'rgba(25, 135, 84, 0.2)',
          borderTopColor: '#198754',
          borderWidth: 3,
        }}
      />
      <span style={{ fontSize: 14, fontWeight: 500 }}>{text}</span>
    </div>
  );
};

export const ProductSkeleton = ({ count = 8 }) => {
  return (
    <div className="product-grid">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="product-card" aria-hidden="true">
          <div className="skeleton" style={{ aspectRatio: '4 / 3', borderRadius: 0 }} />
          <div className="product-card-body" style={{ gap: 10 }}>
            <div className="skeleton" style={{ height: 12, width: '40%' }} />
            <div className="skeleton" style={{ height: 16, width: '85%' }} />
            <div className="skeleton" style={{ height: 12, width: '55%' }} />
            <div className="skeleton" style={{ height: 22, width: '45%', marginTop: 8 }} />
          </div>
          <div className="product-card-footer">
            <div className="skeleton" style={{ height: 38, borderRadius: 999 }} />
          </div>
        </div>
      ))}
    </div>
  );
};

export default Loader;

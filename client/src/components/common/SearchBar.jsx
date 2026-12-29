import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight } from 'lucide-react';
import { productService } from '../../services/productService';
import { formatPrice, resolveAssetUrl } from '../../utils/formatPrice';

const SearchBar = ({
  initialValue = '',
  placeholder = 'Search fresh fruits, veggies, biscuits, namkeen...',
  onSearch,
  navigateOnSubmit = true,
}) => {
  const [query, setQuery] = useState(initialValue);
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const wrapperRef = useRef(null);

  useEffect(() => {
    setQuery(initialValue);
  }, [initialValue]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const res = await productService.getProducts({ search: trimmed, limit: 5 });
        if (active) {
          setResults(res.data || []);
          setOpen(true);
        }
      } catch {
        if (active) setResults([]);
      }
    }, 180);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    setOpen(false);
    if (onSearch) {
      onSearch(trimmed);
    } else if (navigateOnSubmit) {
      navigate(trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : '/shop');
    }
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setOpen(false);
    if (onSearch) onSearch('');
  };

  return (
    <div className="search-wrapper" ref={wrapperRef}>
      <form className="search-bar" onSubmit={handleSubmit} role="search">
        <Search size={18} className="search-icon" aria-hidden="true" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder={placeholder}
          aria-label="Search products"
        />
        {query && (
          <button
            type="button"
            className="search-clear"
            onClick={handleClear}
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        )}
        <button type="submit" className="search-submit" aria-label="Submit search">
          <ArrowRight size={16} />
        </button>
      </form>

      {open && query.trim().length >= 2 && (
        <div className="search-dropdown" role="listbox" aria-label="Search suggestions">
          {results.length === 0 ? (
            <div style={{ padding: '16px', fontSize: 13.5, color: 'var(--color-text-muted)', textAlign: 'center' }}>
              No products matched “{query.trim()}”
            </div>
          ) : (
            <>
              {results.map((item) => (
                <button
                  key={item._id}
                  type="button"
                  className="search-dropdown-item"
                  onClick={() => {
                    setOpen(false);
                    navigate(`/product/${item.slug || item._id}`);
                  }}
                >
                  <img
                    src={resolveAssetUrl(item.images?.[0]?.url)}
                    alt={item.name}
                    className="search-dropdown-thumb"
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: 13.5,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {item.name}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                      {item.category?.name} {item.unit ? `• ${item.unit}` : ''}
                    </div>
                  </div>
                  <strong style={{ fontSize: 13.5, color: 'var(--color-primary)' }}>
                    {formatPrice(item.sellingPrice)}
                  </strong>
                </button>
              ))}
              <button
                type="button"
                className="search-dropdown-footer"
                style={{ width: '100%' }}
                onClick={handleSubmit}
              >
                <span>See all results for “{query.trim()}”</span>
                <ArrowRight size={15} />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;

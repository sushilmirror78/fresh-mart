import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import ProductFilter from '../components/products/ProductFilter';
import ProductGrid from '../components/products/ProductGrid';
import Pagination from '../components/common/Pagination';
import SearchBar from '../components/common/SearchBar';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import { useDebounce } from '../hooks/useDebounce';
import { SORT_OPTIONS } from '../utils/constants';

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 12, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const searchQuery = searchParams.get('search') || '';
  const selectedCategory = searchParams.get('category') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const inStockOnly = searchParams.get('inStock') === 'true';
  const sort = searchParams.get('sort') || 'newest';
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));

  const debouncedMin = useDebounce(minPrice, 400);
  const debouncedMax = useDebounce(maxPrice, 400);

  const updateParams = useCallback(
    (updates, resetPage = true) => {
      const next = new URLSearchParams(searchParams);
      for (const [key, val] of Object.entries(updates)) {
        if (val === '' || val === null || val === undefined) {
          next.delete(key);
        } else {
          next.set(key, String(val));
        }
      }
      if (resetPage) next.set('page', '1');
      setSearchParams(next);
    },
    [searchParams, setSearchParams]
  );

  const handleReset = () => {
    setSearchParams(new URLSearchParams());
  };

  useEffect(() => {
    categoryService
      .getCategories()
      .then((res) => setCategories(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const loadProducts = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await productService.getProducts({
          search: searchQuery || undefined,
          category: selectedCategory || undefined,
          minPrice: debouncedMin || undefined,
          maxPrice: debouncedMax || undefined,
          inStock: inStockOnly ? 'true' : undefined,
          sort,
          page,
          limit: 12,
        });
        if (!active) return;
        setProducts(res.data || []);
        setMeta(res.meta || { total: 0, page: 1, limit: 12, totalPages: 1 });
      } catch (err) {
        if (active) setError(err.message || 'Failed to load products.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProducts();
    return () => {
      active = false;
    };
  }, [searchQuery, selectedCategory, debouncedMin, debouncedMax, inStockOnly, sort, page]);

  const activeCategoryName = categories.find((c) => c.slug === selectedCategory)?.name;

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={14} />
            <span>Shop</span>
            {activeCategoryName && (
              <>
                <ChevronRight size={14} />
                <span>{activeCategoryName}</span>
              </>
            )}
          </div>
          <h1>{activeCategoryName || 'Shop All Groceries'}</h1>
          <p>
            Browse biscuits, chips, chocolates, toffee, namkeen, bhujia, papad & instant food.
          </p>
        </div>
      </div>

      <div className="container">
        <div className="shop-layout">
          <ProductFilter
            categories={categories}
            selectedCategory={selectedCategory}
            minPrice={minPrice}
            maxPrice={maxPrice}
            inStockOnly={inStockOnly}
            onChange={(updates) => updateParams(updates, true)}
            onReset={handleReset}
          />

          <div>
            <div className="shop-toolbar">
              <div className="shop-toolbar-left">
                <strong>{meta.total}</strong> product{meta.total === 1 ? '' : 's'} found
                {searchQuery && (
                  <span className="badge badge-green">Search: "{searchQuery}"</span>
                )}
              </div>

              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ width: 220 }}>
                  <SearchBar
                    initialValue={searchQuery}
                    placeholder="Filter by keyword..."
                    onSearch={(val) => updateParams({ search: val }, true)}
                  />
                </div>
                <select
                  className="form-control"
                  style={{ width: 'auto', minWidth: 165, padding: '9px 12px', fontSize: 13.5 }}
                  value={sort}
                  onChange={(e) => updateParams({ sort: e.target.value }, true)}
                  aria-label="Sort products"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {error && (
              <div className="alert alert-danger" style={{ marginBottom: 18 }}>
                {error}
              </div>
            )}

            <ProductGrid
              products={products}
              loading={loading}
              skeletonCount={8}
              emptyTitle="No matching products"
              emptyText="Try clearing your filters or searching with a different keyword."
            />

            <Pagination
              page={meta.page}
              totalPages={meta.totalPages}
              onPageChange={(nextPage) => {
                updateParams({ page: nextPage }, false);
                window.scrollTo({ top: 180, behavior: 'smooth' });
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Shop;

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, ArrowRight } from 'lucide-react';
import HeroBanner from '../components/home/HeroBanner';
import HomeCategories from '../components/home/Categories';
import BestSellers from '../components/home/BestSellers';
import Offers from '../components/home/Offers';
import FreshProduceSection from '../components/home/FreshProduceSection';
import TestimonialsSection from '../components/home/TestimonialsSection';
import NewsletterSection from '../components/home/NewsletterSection';
import ProductGrid from '../components/products/ProductGrid';
import ProductQuickView from '../components/common/ProductQuickView';
import Reveal from '../components/common/Reveal';
import { categoryService } from '../services/categoryService';
import { productService } from '../services/productService';

const Home = () => {
  const [categories, setCategories] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadHome = async () => {
      setLoading(true);
      setError('');
      try {
        const [catRes, prodRes, bestRes] = await Promise.all([
          categoryService.getCategories(),
          productService.getProducts({ limit: 30 }),
          productService.getProducts({ bestSeller: 'true', sort: 'best_selling', limit: 4 }),
        ]);
        if (!active) return;
        setCategories(catRes.data || []);
        setAllProducts(prodRes.data || []);
        setBestSellers(bestRes.data || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load storefront catalog.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadHome();
    return () => {
      active = false;
    };
  }, []);

  const trendingBase = allProducts.filter((p) => p.isTrending || p.isFeatured);
  const filteredTrending =
    selectedCategory === 'all'
      ? trendingBase
      : allProducts.filter((p) => p.category?.slug === selectedCategory);

  const produceProducts = allProducts.filter(
    (p) => p.category?.slug === 'fresh-fruits' || p.category?.slug === 'fresh-vegetables'
  );

  return (
    <div>
      {/* 4. Hero Section */}
      <HeroBanner />

      {error && (
        <div className="container" style={{ marginBottom: 16 }}>
          <div className="alert alert-danger">{error}</div>
        </div>
      )}

      {/* 5. Shop by Categories */}
      <Reveal>
        <HomeCategories categories={categories} loading={loading} />
      </Reveal>

      {/* 6. Trending Products with Live Category Filtering */}
      <Reveal>
        <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">
                <Flame size={14} /> Popular Right Now
              </span>
              <h2 className="section-title">Trending Groceries</h2>
              <p className="section-subtitle">
                Filter our most-ordered essentials by category or explore the full catalog.
              </p>
            </div>
            <Link to="/shop" className="btn btn-outline btn-sm">
              View All Products <ArrowRight size={15} />
            </Link>
          </div>

          <div className="filter-pill-row" role="tablist" aria-label="Filter trending products by category">
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              className={`filter-pill ${selectedCategory === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('all')}
            >
              All Trending
            </button>
            {categories.slice(0, 6).map((cat) => (
              <button
                key={cat._id}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat.slug}
                className={`filter-pill ${selectedCategory === cat.slug ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat.slug)}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <ProductGrid
            products={filteredTrending.slice(0, 8)}
            loading={loading}
            skeletonCount={8}
            onQuickView={setQuickViewProduct}
            emptyTitle="No items in this category yet"
            emptyText="Try selecting another category or view all products."
          />
        </div>
      </section>
      </Reveal>

      {/* 7. Best-Selling Products */}
      <Reveal>
        <BestSellers products={bestSellers} loading={loading} />
      </Reveal>

      {/* 8. Special Discounts & Promotional Banners */}
      <Reveal>
        <Offers />
      </Reveal>

      {/* 9. Fresh Fruits and Vegetables Section */}
      <Reveal>
        <FreshProduceSection products={produceProducts} loading={loading} />
      </Reveal>

      {/* 10. Customer Testimonials */}
      <Reveal>
        <TestimonialsSection />
      </Reveal>

      {/* 11. Newsletter Subscription */}
      <Reveal>
        <NewsletterSection />
      </Reveal>

      {quickViewProduct && (
        <ProductQuickView
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </div>
  );
};

export default Home;

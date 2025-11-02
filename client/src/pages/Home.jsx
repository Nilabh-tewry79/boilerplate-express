import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const [featuredRes, trendingRes] = await Promise.all([
        fetch('/api/products/featured'),
        fetch('/api/products/trending')
      ]);

      const featured = await featuredRes.json();
      const trending = await trendingRes.json();

      setFeaturedProducts(featured);
      setTrendingProducts(trending);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { name: 'Electronics', icon: '💻', color: '#4F46E5' },
    { name: 'Clothing', icon: '👕', color: '#EC4899' },
    { name: 'Books', icon: '📚', color: '#10B981' },
    { name: 'Home & Garden', icon: '🏡', color: '#F59E0B' },
    { name: 'Sports', icon: '⚽', color: '#EF4444' },
    { name: 'Toys', icon: '🎮', color: '#8B5CF6' },
    { name: 'Beauty', icon: '💄', color: '#EC4899' },
    { name: 'Food', icon: '🍔', color: '#F97316' }
  ];

  return (
    <div className="home">
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">Welcome to ShopHub</h1>
            <p className="hero-subtitle">
              Discover amazing products at unbeatable prices. Your one-stop shop for everything you need.
            </p>
            <div className="hero-buttons">
              <Link to="/products" className="btn btn-primary btn-lg">
                Shop Now
              </Link>
              <Link to="/products?category=Electronics" className="btn btn-secondary btn-lg">
                Browse Categories
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="categories-section">
        <div className="container">
          <h2 className="section-title">Shop by Category</h2>
          <div className="categories-grid">
            {categories.map((category) => (
              <Link
                key={category.name}
                to={`/products?category=${category.name}`}
                className="category-card"
                style={{ borderColor: category.color }}
              >
                <div className="category-icon" style={{ backgroundColor: category.color }}>
                  {category.icon}
                </div>
                <h3>{category.name}</h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {loading ? (
        <div className="loading">Loading products...</div>
      ) : (
        <>
          {featuredProducts.length > 0 && (
            <section className="products-section">
              <div className="container">
                <div className="section-header">
                  <h2 className="section-title">Featured Products</h2>
                  <Link to="/products" className="view-all-link">View All →</Link>
                </div>
                <div className="products-grid">
                  {featuredProducts.slice(0, 4).map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>
              </div>
            </section>
          )}

          {trendingProducts.length > 0 && (
            <section className="products-section">
              <div className="container">
                <div className="section-header">
                  <h2 className="section-title">Trending Now</h2>
                  <Link to="/products" className="view-all-link">View All →</Link>
                </div>
                <div className="products-grid">
                  {trendingProducts.slice(0, 4).map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      )}

      <section className="features-section">
        <div className="container">
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🚚</div>
              <h3>Free Shipping</h3>
              <p>On orders over $50</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h3>Secure Payment</h3>
              <p>100% secure transactions</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">↩️</div>
              <h3>Easy Returns</h3>
              <p>30-day return policy</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💬</div>
              <h3>24/7 Support</h3>
              <p>Dedicated customer service</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

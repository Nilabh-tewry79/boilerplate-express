import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout, isAdmin } = useAuth();
  const { cartItemsCount } = useCart();
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${searchQuery}`);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-content">
          <Link to="/" className="logo">
            <span className="logo-icon">🛒</span>
            <span className="logo-text">ShopHub</span>
          </Link>

          <form className="search-bar" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
            <button type="submit" className="search-button">
              Search
            </button>
          </form>

          <div className="nav-links">
            <Link to="/products" className="nav-link">Products</Link>
            
            {user ? (
              <>
                <Link to="/orders" className="nav-link">Orders</Link>
                <Link to="/profile" className="nav-link">Profile</Link>
                {isAdmin && (
                  <Link to="/admin" className="nav-link admin-link">Admin</Link>
                )}
                <Link to="/cart" className="nav-link cart-link">
                  Cart
                  {cartItemsCount > 0 && (
                    <span className="cart-badge">{cartItemsCount}</span>
                  )}
                </Link>
                <button onClick={handleLogout} className="nav-link logout-btn">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/cart" className="nav-link cart-link">
                  Cart
                  {cartItemsCount > 0 && (
                    <span className="cart-badge">{cartItemsCount}</span>
                  )}
                </Link>
                <Link to="/login" className="nav-link">Login</Link>
                <Link to="/signup" className="btn btn-primary">Sign Up</Link>
              </>
            )}
          </div>

          <button 
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            ☰
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="mobile-menu">
            <Link to="/products" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
              Products
            </Link>
            {user ? (
              <>
                <Link to="/orders" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                  Orders
                </Link>
                <Link to="/profile" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                  Profile
                </Link>
                {isAdmin && (
                  <Link to="/admin" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                    Admin Dashboard
                  </Link>
                )}
                <Link to="/cart" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                  Cart ({cartItemsCount})
                </Link>
                <button onClick={handleLogout} className="mobile-link">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/cart" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                  Cart ({cartItemsCount})
                </Link>
                <Link to="/login" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                  Login
                </Link>
                <Link to="/signup" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                  Sign Up
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

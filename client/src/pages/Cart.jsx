import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/api';

const Cart = () => {
  const { cart, updateCartItem, removeFromCart, loading } = useCart();
  const { isAuthenticated } = useAuth();

  if (loading) {
    return <div className="loading">Loading cart...</div>;
  }

  if (!isAuthenticated) {
    return (
      <div className="container">
        <div className="empty-cart">
          <h2>Please login to view your cart</h2>
          <Link to="/login" className="btn btn-primary">Login</Link>
        </div>
      </div>
    );
  }

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="container">
        <div className="empty-cart">
          <h2>Your cart is empty</h2>
          <p>Add some products to get started!</p>
          <Link to="/products" className="btn btn-primary">Browse Products</Link>
        </div>
      </div>
    );
  }

  const handleQuantityChange = (productId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(productId);
    } else {
      updateCartItem(productId, newQuantity);
    }
  };

  return (
    <div className="cart-page">
      <div className="container">
        <h1 className="page-title">Shopping Cart</h1>

        <div className="cart-layout">
          <div className="cart-items">
            {cart.items.map((item) => (
              <div key={item._id} className="cart-item">
                <img 
                  src={item.product.images?.[0] || `https://via.placeholder.com/150?text=${encodeURIComponent(item.product.name)}`}
                  alt={item.product.name}
                  className="cart-item-image"
                />
                
                <div className="cart-item-details">
                  <Link to={`/products/${item.product._id}`} className="cart-item-name">
                    {item.product.name}
                  </Link>
                  <div className="cart-item-category">{item.product.category}</div>
                  <div className="cart-item-price">{formatPrice(item.price)}</div>
                </div>

                <div className="cart-item-actions">
                  <div className="quantity-controls">
                    <button 
                      onClick={() => handleQuantityChange(item.product._id, item.quantity - 1)}
                      className="qty-btn"
                    >
                      -
                    </button>
                    <span className="qty-display">{item.quantity}</span>
                    <button 
                      onClick={() => handleQuantityChange(item.product._id, item.quantity + 1)}
                      className="qty-btn"
                      disabled={item.quantity >= item.product.stock}
                    >
                      +
                    </button>
                  </div>

                  <div className="cart-item-total">
                    {formatPrice(item.price * item.quantity)}
                  </div>

                  <button 
                    onClick={() => removeFromCart(item.product._id)}
                    className="remove-btn"
                    aria-label="Remove item"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h2>Order Summary</h2>
            
            <div className="summary-row">
              <span>Subtotal:</span>
              <span>{formatPrice(cart.totalAmount)}</span>
            </div>
            
            <div className="summary-row">
              <span>Shipping:</span>
              <span>{cart.totalAmount > 50 ? 'FREE' : formatPrice(5.99)}</span>
            </div>
            
            <div className="summary-row">
              <span>Tax (10%):</span>
              <span>{formatPrice(cart.totalAmount * 0.1)}</span>
            </div>
            
            <div className="summary-divider"></div>
            
            <div className="summary-row summary-total">
              <span>Total:</span>
              <span>
                {formatPrice(
                  cart.totalAmount + 
                  (cart.totalAmount > 50 ? 0 : 5.99) + 
                  (cart.totalAmount * 0.1)
                )}
              </span>
            </div>

            <Link to="/checkout" className="btn btn-primary btn-lg btn-block">
              Proceed to Checkout
            </Link>

            <Link to="/products" className="continue-shopping">
              ← Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;

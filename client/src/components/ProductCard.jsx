import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/api';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();

  const handleAddToCart = async (e) => {
    e.preventDefault();
    const result = await addToCart(product._id);
    if (result.success) {
      alert('Product added to cart!');
    } else {
      alert(result.message || 'Failed to add to cart');
    }
  };

  const imageUrl = product.images && product.images.length > 0 
    ? product.images[0] 
    : `https://via.placeholder.com/300x300?text=${encodeURIComponent(product.name)}`;

  return (
    <Link to={`/products/${product._id}`} className="product-card">
      <div className="product-image">
        <img src={imageUrl} alt={product.name} />
        {product.stock === 0 && (
          <div className="out-of-stock-badge">Out of Stock</div>
        )}
        {product.featured && (
          <div className="featured-badge">Featured</div>
        )}
      </div>
      
      <div className="product-info">
        <div className="product-category">{product.category}</div>
        <h3 className="product-name">{product.name}</h3>
        <p className="product-description">
          {product.description.substring(0, 80)}...
        </p>
        
        <div className="product-footer">
          <div className="product-price">{formatPrice(product.price)}</div>
          <button 
            className="btn btn-primary btn-sm"
            onClick={handleAddToCart}
            disabled={product.stock === 0}
          >
            {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>

        {product.rating > 0 && (
          <div className="product-rating">
            <span className="stars">{'⭐'.repeat(Math.round(product.rating))}</span>
            <span className="rating-text">({product.numReviews})</span>
          </div>
        )}
      </div>
    </Link>
  );
};

export default ProductCard;

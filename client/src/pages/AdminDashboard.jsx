import { useState, useEffect } from 'react';
import { formatPrice } from '../utils/api';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('analytics');
  const [analytics, setAnalytics] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Electronics',
    stock: '',
    featured: false,
    images: []
  });

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    const token = localStorage.getItem('token');
    const headers = { 'Authorization': `Bearer ${token}` };

    try {
      if (activeTab === 'analytics') {
        const response = await fetch('/api/analytics/dashboard', { headers });
        const data = await response.json();
        setAnalytics(data);
      } else if (activeTab === 'products') {
        const response = await fetch('/api/products?limit=100', { headers });
        const data = await response.json();
        setProducts(data);
      } else if (activeTab === 'orders') {
        const response = await fetch('/api/orders/all', { headers });
        const data = await response.json();
        setOrders(data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProductFormChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setProductForm({
      ...productForm,
      [e.target.name]: value
    });
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    try {
      const url = editingProduct 
        ? `/api/products/${editingProduct._id}` 
        : '/api/products';
      
      const method = editingProduct ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...productForm,
          price: parseFloat(productForm.price),
          stock: parseInt(productForm.stock)
        })
      });

      if (response.ok) {
        alert(editingProduct ? 'Product updated!' : 'Product created!');
        setShowProductForm(false);
        setEditingProduct(null);
        setProductForm({
          name: '',
          description: '',
          price: '',
          category: 'Electronics',
          stock: '',
          featured: false,
          images: []
        });
        fetchData();
      }
    } catch (error) {
      alert('Error saving product');
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      stock: product.stock,
      featured: product.featured,
      images: product.images || []
    });
    setShowProductForm(true);
  };

  const handleDeleteProduct = async (productId) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        alert('Product deleted!');
        fetchData();
      }
    } catch (error) {
      alert('Error deleting product');
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        alert('Order status updated!');
        fetchData();
      }
    } catch (error) {
      alert('Error updating order status');
    }
  };

  return (
    <div className="admin-dashboard">
      <div className="container">
        <h1 className="page-title">Admin Dashboard</h1>

        <div className="admin-tabs">
          <button
            className={`admin-tab ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            Analytics
          </button>
          <button
            className={`admin-tab ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            Products
          </button>
          <button
            className={`admin-tab ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            Orders
          </button>
        </div>

        {loading ? (
          <div className="loading">Loading...</div>
        ) : (
          <>
            {activeTab === 'analytics' && analytics && (
              <div className="analytics-content">
                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-icon">👥</div>
                    <div className="stat-value">{analytics.summary.totalUsers}</div>
                    <div className="stat-label">Total Users</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon">📦</div>
                    <div className="stat-value">{analytics.summary.totalProducts}</div>
                    <div className="stat-label">Total Products</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon">🛒</div>
                    <div className="stat-value">{analytics.summary.totalOrders}</div>
                    <div className="stat-label">Total Orders</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon">💰</div>
                    <div className="stat-value">{formatPrice(analytics.summary.totalRevenue)}</div>
                    <div className="stat-label">Total Revenue</div>
                  </div>
                </div>

                <div className="analytics-section">
                  <h2>Top Products by Views</h2>
                  <div className="table-responsive">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>Category</th>
                          <th>Views</th>
                          <th>Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        {analytics.topProducts.map((product) => (
                          <tr key={product._id}>
                            <td>{product.name}</td>
                            <td>{product.category}</td>
                            <td>{product.views}</td>
                            <td>{formatPrice(product.price)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'products' && (
              <div className="products-content">
                <div className="content-header">
                  <h2>Manage Products</h2>
                  <button
                    className="btn btn-primary"
                    onClick={() => {
                      setShowProductForm(true);
                      setEditingProduct(null);
                      setProductForm({
                        name: '',
                        description: '',
                        price: '',
                        category: 'Electronics',
                        stock: '',
                        featured: false,
                        images: []
                      });
                    }}
                  >
                    Add New Product
                  </button>
                </div>

                {showProductForm && (
                  <div className="product-form-modal">
                    <div className="modal-content">
                      <div className="modal-header">
                        <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
                        <button onClick={() => setShowProductForm(false)} className="close-btn">✕</button>
                      </div>
                      <form onSubmit={handleProductSubmit} className="product-form">
                        <div className="form-group">
                          <label>Product Name</label>
                          <input
                            type="text"
                            name="name"
                            value={productForm.name}
                            onChange={handleProductFormChange}
                            required
                            className="form-input"
                          />
                        </div>

                        <div className="form-group">
                          <label>Description</label>
                          <textarea
                            name="description"
                            value={productForm.description}
                            onChange={handleProductFormChange}
                            required
                            className="form-input"
                            rows="4"
                          />
                        </div>

                        <div className="form-row">
                          <div className="form-group">
                            <label>Price</label>
                            <input
                              type="number"
                              name="price"
                              value={productForm.price}
                              onChange={handleProductFormChange}
                              required
                              step="0.01"
                              className="form-input"
                            />
                          </div>

                          <div className="form-group">
                            <label>Stock</label>
                            <input
                              type="number"
                              name="stock"
                              value={productForm.stock}
                              onChange={handleProductFormChange}
                              required
                              className="form-input"
                            />
                          </div>
                        </div>

                        <div className="form-group">
                          <label>Category</label>
                          <select
                            name="category"
                            value={productForm.category}
                            onChange={handleProductFormChange}
                            className="form-input"
                          >
                            <option value="Electronics">Electronics</option>
                            <option value="Clothing">Clothing</option>
                            <option value="Books">Books</option>
                            <option value="Home & Garden">Home & Garden</option>
                            <option value="Sports">Sports</option>
                            <option value="Toys">Toys</option>
                            <option value="Beauty">Beauty</option>
                            <option value="Food">Food</option>
                          </select>
                        </div>

                        <div className="form-group">
                          <label className="checkbox-label">
                            <input
                              type="checkbox"
                              name="featured"
                              checked={productForm.featured}
                              onChange={handleProductFormChange}
                            />
                            <span>Featured Product</span>
                          </label>
                        </div>

                        <div className="form-actions">
                          <button type="submit" className="btn btn-primary">
                            {editingProduct ? 'Update Product' : 'Create Product'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowProductForm(false)}
                            className="btn btn-secondary"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}

                <div className="table-responsive">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Views</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((product) => (
                        <tr key={product._id}>
                          <td>{product.name}</td>
                          <td>{product.category}</td>
                          <td>{formatPrice(product.price)}</td>
                          <td>{product.stock}</td>
                          <td>{product.views}</td>
                          <td>
                            <button
                              onClick={() => handleEditProduct(product)}
                              className="btn btn-sm btn-secondary"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(product._id)}
                              className="btn btn-sm btn-danger"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="orders-content">
                <h2>Manage Orders</h2>
                <div className="table-responsive">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order) => (
                        <tr key={order._id}>
                          <td>#{order._id.slice(-8)}</td>
                          <td>{order.user?.name}</td>
                          <td>{formatPrice(order.totalAmount)}</td>
                          <td>
                            <select
                              value={order.status}
                              onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value)}
                              className="status-select"
                            >
                              <option value="Pending">Pending</option>
                              <option value="Processing">Processing</option>
                              <option value="Shipped">Shipped</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td>{new Date(order.orderDate).toLocaleDateString()}</td>
                          <td>
                            <button className="btn btn-sm btn-secondary">View</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;

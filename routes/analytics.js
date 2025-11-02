const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const { protect, admin } = require('../middleware/auth');

router.get('/dashboard', protect, admin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    
    const orders = await Order.find();
    const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);

    const topProducts = await Product.find()
      .sort({ views: -1 })
      .limit(5)
      .select('name views price category');

    const recentOrders = await Order.find()
      .populate('user', 'name email')
      .sort({ orderDate: -1 })
      .limit(10);

    const categoryStats = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalValue: { $sum: { $multiply: ['$price', '$stock'] } }
        }
      }
    ]);

    const ordersByStatus = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      summary: {
        totalUsers,
        totalProducts,
        totalOrders,
        totalRevenue
      },
      topProducts,
      recentOrders,
      categoryStats,
      ordersByStatus
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/products/views', protect, admin, async (req, res) => {
  try {
    const products = await Product.find()
      .sort({ views: -1 })
      .select('name views category price');
    
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/revenue', protect, admin, async (req, res) => {
  try {
    const revenueByMonth = await Order.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$orderDate' },
            month: { $month: '$orderDate' }
          },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 }
    ]);

    res.json(revenueByMonth);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

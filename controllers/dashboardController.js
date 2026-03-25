const mongoose = require('mongoose');

// These models come from the MAIN bhojan-app MongoDB database
// Since we connect to the same DB (bhojan), we reuse them here
const Order   = mongoose.models.Order   || require('../models/sharedModels').Order;
const User    = mongoose.models.User    || require('../models/sharedModels').User;
const Product = mongoose.models.Product || require('../models/sharedModels').Product;

// @route  GET /api/admin/dashboard/stats
const getStats = async (req, res) => {
  try {
    const now       = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart  = new Date(now - 7 * 24 * 60 * 60 * 1000);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalOrders, todayOrders, totalRevenue, todayRevenue,
      totalCustomers, newCustomersToday, totalProducts,
      ordersByStatus, recentOrders, topProducts, revenueByDay,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: todayStart } }),

      Order.aggregate([
        { $match: { orderStatus: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: todayStart }, orderStatus: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),

      User.countDocuments(),
      User.countDocuments({ createdAt: { $gte: todayStart } }),

      Product.countDocuments({ isAvailable: true }),

      // Orders grouped by status
      Order.aggregate([
        { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
      ]),

      // Last 8 orders with customer info
      Order.find()
        .sort({ createdAt: -1 })
        .limit(8)
        .populate('user', 'name email')
        .select('orderNumber totalAmount orderStatus paymentMethod createdAt items deliveryAddress'),

      // Top selling products
      Order.aggregate([
        { $match: { orderStatus: { $ne: 'cancelled' } } },
        { $unwind: '$items' },
        { $group: { _id: '$items.name', emoji: { $first: '$items.emoji' }, totalSold: { $sum: '$items.quantity' }, revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } },
        { $sort: { totalSold: -1 } },
        { $limit: 8 },
      ]),

      // Revenue last 7 days
      Order.aggregate([
        { $match: { createdAt: { $gte: weekStart }, orderStatus: { $ne: 'cancelled' } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$totalAmount' }, orders: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

    // Build status map
    const statusMap = {};
    ordersByStatus.forEach(s => { statusMap[s._id] = s.count; });

    res.json({
      success: true,
      stats: {
        totalOrders,
        todayOrders,
        totalRevenue:    totalRevenue[0]?.total    || 0,
        todayRevenue:    todayRevenue[0]?.total    || 0,
        totalCustomers,
        newCustomersToday,
        totalProducts,
        ordersByStatus:  statusMap,
        recentOrders,
        topProducts,
        revenueByDay,
      },
    });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getStats };

const { User, Order } = require('../models/sharedModels');

// @route  GET /api/admin/customers
const getAllCustomers = async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const filter = { role: { $ne: 'admin' } };
    if (search) {
      filter.$or = [
        { name:  { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }
    const skip  = (page - 1) * limit;
    const total = await User.countDocuments(filter);
    const users = await User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit));

    // For each user, get their order count and total spend
    const enriched = await Promise.all(users.map(async (u) => {
      const agg = await Order.aggregate([
        { $match: { user: u._id, orderStatus: { $ne: 'cancelled' } } },
        { $group: { _id: null, count: { $sum: 1 }, spend: { $sum: '$totalAmount' } } },
      ]);
      return {
        ...u.toObject(),
        orderCount: agg[0]?.count || 0,
        totalSpend: agg[0]?.spend || 0,
      };
    }));

    res.json({ success: true, total, page: Number(page), pages: Math.ceil(total / limit), customers: enriched });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  GET /api/admin/customers/:id
const getCustomer = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Customer not found' });
    const orders = await Order.find({ user: user._id }).sort({ createdAt: -1 }).limit(10);
    const agg    = await Order.aggregate([
      { $match: { user: user._id, orderStatus: { $ne: 'cancelled' } } },
      { $group: { _id: null, count: { $sum: 1 }, spend: { $sum: '$totalAmount' } } },
    ]);
    res.json({
      success: true,
      customer: { ...user.toObject(), orderCount: agg[0]?.count || 0, totalSpend: agg[0]?.spend || 0 },
      recentOrders: orders,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAllCustomers, getCustomer };

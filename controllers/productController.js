const { Product, Order } = require('../models/sharedModels');

// @route  GET /api/admin/products
const getAllProducts = async (req, res) => {
  try {
    const { category, dietType, search, available } = req.query;
    const filter = {};
    if (category && category !== 'all') filter.category = category;
    if (dietType && dietType !== 'all') filter.dietType  = dietType;
    if (available !== undefined)        filter.isAvailable = available === 'true';
    if (search) filter.$or = [{ name: { $regex: search, $options: 'i' } }];

    const products = await Product.find(filter).sort({ createdAt: -1 });

    // Enrich with sales data
    const enriched = await Promise.all(products.map(async (p) => {
      const agg = await Order.aggregate([
        { $match: { orderStatus: { $ne: 'cancelled' } } },
        { $unwind: '$items' },
        { $match: { 'items.name': p.name } },
        { $group: { _id: null, sold: { $sum: '$items.quantity' }, revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } },
      ]);
      return { ...p.toObject(), totalSold: agg[0]?.sold || 0, totalRevenue: agg[0]?.revenue || 0 };
    }));

    res.json({ success: true, count: enriched.length, products: enriched });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  PUT /api/admin/products/:id
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, message: 'Product updated', product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  POST /api/admin/products
const createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, product });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @route  DELETE /api/admin/products/:id
const deleteProduct = async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAllProducts, updateProduct, createProduct, deleteProduct };

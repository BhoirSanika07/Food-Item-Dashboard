// These are the SAME schemas used in bhojan-app/server/models/
// We define them here so admin server can read from the same MongoDB collections
// MongoDB collection names: users, products, orders, carts

const mongoose = require('mongoose');

// ---- USER (matches bhojan-app User.js) ----
const userSchema = new mongoose.Schema({
  name:    { type: String },
  email:   { type: String },
  phone:   { type: String },
  address: { street: String, city: String, pincode: String },
  role:    { type: String, default: 'user' },
}, { timestamps: true });

// ---- PRODUCT (matches bhojan-app Product.js) ----
const productSchema = new mongoose.Schema({
  name:            { type: String },
  description:     { type: String },
  price:           { type: Number },
  category:        { type: String },
  dietType:        { type: String },
  emoji:           { type: String },
  rating:          { type: Number },
  preparationTime: { type: String },
  tag:             { type: String },
  isAvailable:     { type: Boolean, default: true },
}, { timestamps: true });

// ---- ORDER (matches bhojan-app Order.js) ----
const orderItemSchema = new mongoose.Schema({
  product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name:     String,
  emoji:    String,
  quantity: Number,
  price:    Number,
});

const orderSchema = new mongoose.Schema({
  user:          { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  orderNumber:   String,
  items:         [orderItemSchema],
  deliveryAddress: { name: String, phone: String, street: String, city: String, pincode: String },
  subtotal:      Number,
  deliveryFee:   Number,
  discount:      Number,
  totalAmount:   Number,
  paymentMethod: String,
  paymentStatus: String,
  orderStatus:   { type: String, default: 'confirmed' },
  estimatedDelivery: Date,
  notes:         String,
}, { timestamps: true });

// Use mongoose.models to avoid "Cannot overwrite model" error on hot reload
const User    = mongoose.models.User    || mongoose.model('User',    userSchema);
const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
const Order   = mongoose.models.Order   || mongoose.model('Order',   orderSchema);

module.exports = { User, Product, Order };

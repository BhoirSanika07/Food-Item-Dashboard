const mongoose = require('mongoose');

const deliveryPartnerSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  phone:    { type: String, required: true },
  email:    { type: String, lowercase: true, trim: true },
  vehicle:  { type: String, enum: ['bike', 'scooter', 'bicycle', 'car'], default: 'bike' },
  vehicleNumber: { type: String, trim: true },
  zone:     { type: String, default: 'Mumbai Central' },
  status:   { type: String, enum: ['available', 'on_delivery', 'offline'], default: 'available' },
  rating:   { type: Number, default: 4.5, min: 0, max: 5 },
  totalDeliveries: { type: Number, default: 0 },
  todayDeliveries: { type: Number, default: 0 },
  earnings: { today: { type: Number, default: 0 }, total: { type: Number, default: 0 } },
  joinedDate: { type: Date, default: Date.now },
  isActive: { type: Boolean, default: true },
  currentOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
}, { timestamps: true });

module.exports = mongoose.model('DeliveryPartner', deliveryPartnerSchema);

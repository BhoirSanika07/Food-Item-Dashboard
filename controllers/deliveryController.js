const DeliveryPartner = require('../models/DeliveryPartner');

const seedPartners = [
  { name: 'Rahul Patil',    phone: '9876543210', email: 'rahul@bhojan.com',   vehicle: 'bike',    vehicleNumber: 'MH01-AB1234', zone: 'Bandra West',      rating: 4.8, totalDeliveries: 342, earnings: { today: 480, total: 52400 } },
  { name: 'Sanjay Yadav',   phone: '9876543211', email: 'sanjay@bhojan.com',  vehicle: 'scooter', vehicleNumber: 'MH02-CD5678', zone: 'Andheri East',     rating: 4.6, totalDeliveries: 210, earnings: { today: 320, total: 31200 } },
  { name: 'Priya Sharma',   phone: '9876543212', email: 'priya@bhojan.com',   vehicle: 'scooter', vehicleNumber: 'MH03-EF9012', zone: 'Juhu',             rating: 4.9, totalDeliveries: 518, status: 'on_delivery', earnings: { today: 640, total: 78600 } },
  { name: 'Amit Kumar',     phone: '9876543213', email: 'amit@bhojan.com',    vehicle: 'bike',    vehicleNumber: 'MH04-GH3456', zone: 'Dadar',            rating: 4.5, totalDeliveries: 189, earnings: { today: 280, total: 24300 } },
  { name: 'Sneha Desai',    phone: '9876543214', email: 'sneha@bhojan.com',   vehicle: 'bicycle', vehicleNumber: 'N/A',         zone: 'Colaba',           rating: 4.7, totalDeliveries: 95,  earnings: { today: 140, total: 12100 } },
  { name: 'Vikram Singh',   phone: '9876543215', email: 'vikram@bhojan.com',  vehicle: 'bike',    vehicleNumber: 'MH05-IJ7890', zone: 'Powai',            rating: 4.4, totalDeliveries: 276, status: 'on_delivery', earnings: { today: 400, total: 38900 } },
  { name: 'Deepak Nair',    phone: '9876543216', email: 'deepak@bhojan.com',  vehicle: 'scooter', vehicleNumber: 'MH06-KL2345', zone: 'Malad',            rating: 4.6, totalDeliveries: 143, earnings: { today: 200, total: 18700 } },
  { name: 'Kavya Reddy',    phone: '9876543217', email: 'kavya@bhojan.com',   vehicle: 'bike',    vehicleNumber: 'MH07-MN6789', zone: 'Thane',            rating: 4.8, totalDeliveries: 401, earnings: { today: 560, total: 61200 } },
];

// @route  POST /api/admin/delivery/seed
const seedDeliveryPartners = async (req, res) => {
  try {
    const count = await DeliveryPartner.countDocuments();
    if (count > 0) return res.json({ success: true, message: `${count} partners already exist` });
    await DeliveryPartner.insertMany(seedPartners);
    res.status(201).json({ success: true, message: `Seeded ${seedPartners.length} delivery partners` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  GET /api/admin/delivery
const getAll = async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    if (search) filter.$or = [
      { name:  { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
      { zone:  { $regex: search, $options: 'i' } },
    ];
    const partners = await DeliveryPartner.find(filter).sort({ totalDeliveries: -1 });
    res.json({ success: true, count: partners.length, partners });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  PUT /api/admin/delivery/:id
const updatePartner = async (req, res) => {
  try {
    const partner = await DeliveryPartner.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!partner) return res.status(404).json({ success: false, message: 'Partner not found' });
    res.json({ success: true, partner });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  POST /api/admin/delivery
const createPartner = async (req, res) => {
  try {
    const partner = await DeliveryPartner.create(req.body);
    res.status(201).json({ success: true, partner });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, updatePartner, createPartner, seedDeliveryPartners };

const Admin = require('../models/Admin');
const { generateToken } = require('../middleware/authMiddleware');

// @route  POST /api/admin/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password required' });

    const admin = await Admin.findOne({ email }).select('+password');
    if (!admin || !(await admin.comparePassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });

    admin.lastLogin = new Date();
    await admin.save({ validateBeforeSave: false });

    const token = generateToken(admin._id);
    res.json({
      success: true,
      token,
      admin: { _id: admin._id, name: admin.name, email: admin.email, role: admin.role },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  GET /api/admin/auth/me
const getMe = async (req, res) => {
  res.json({ success: true, admin: req.admin });
};

// @route  POST /api/admin/auth/seed
// Creates the first admin account (only if no admin exists)
const seedAdmin = async (req, res) => {
  try {
    const count = await Admin.countDocuments();
    if (count > 0)
      return res.json({ success: true, message: 'Admin already exists. Use /login.' });

    const admin = await Admin.create({
      name: 'Super Admin',
      email: 'admin@bhojan.com',
      password: 'admin123',
      role: 'superadmin',
    });
    res.status(201).json({
      success: true,
      message: '✅ Admin created! Login with admin@bhojan.com / admin123',
      credentials: { email: 'admin@bhojan.com', password: 'admin123' },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { login, getMe, seedAdmin };

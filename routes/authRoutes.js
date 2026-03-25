const express = require('express');
const r = express.Router();
const { login, getMe, seedAdmin } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
r.post('/login', login);
r.get('/me',     protect, getMe);
r.post('/seed',  seedAdmin);
module.exports = r;

// dashboardRoutes.js
const express = require('express');
const r = express.Router();
const { getStats } = require('../controllers/dashboardController');
const { protect }  = require('../middleware/authMiddleware');
r.get('/stats', protect, getStats);
module.exports = r;
